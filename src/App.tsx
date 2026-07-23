import React, { useState, useEffect, useMemo } from 'react';
import { 
  signInWithPopup, signOut, onAuthStateChanged, User 
} from 'firebase/auth';
import { 
  LogOut, ShieldAlert, Key, LayoutDashboard, Database, 
  Users, UserCog, RefreshCw, Layers, Sparkles, BookOpen, UserCheck
} from 'lucide-react';
import { auth, googleProvider } from './firebase';
import { 
  fetchStudentsFromDb, saveStudentToDb, deleteStudentFromDb,
  fetchLecturersFromDb, saveLecturerToDb, deleteLecturerFromDb,
  fetchAdminsFromDb, saveAdminToDb, deleteAdminFromDb,
  seedFirestore 
} from './dbHelper';
import { Student, Lecturer, AdminUser, UserProfile } from './types';

// Subcomponents
import Dashboard from './components/Dashboard';
import StudentManager from './components/StudentManager';
import LecturerManager from './components/LecturerManager';
import AdminManager from './components/AdminManager';

export default function App() {
  // Authentication & Profile state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // Database lists
  const [students, setStudents] = useState<Student[]>([]);
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  
  // Loading & syncing states
  const [isDataSyncing, setIsDataSyncing] = useState(false);
  const [dbStatusMsg, setDbStatusMsg] = useState<string | null>(null);

  // Active navigation view state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'students' | 'lecturers' | 'admins'>('dashboard');

  // Load and sync all databases from Firestore (or local state fallback)
  const syncDatabase = async () => {
    setIsDataSyncing(true);
    setDbStatusMsg('กำลังดึงข้อมูลล่าสุดจากเซิร์ฟเวอร์...');
    try {
      const fetchedStudents = await fetchStudentsFromDb();
      const fetchedLecturers = await fetchLecturersFromDb();
      const fetchedAdmins = await fetchAdminsFromDb();
      
      setStudents(fetchedStudents);
      setLecturers(fetchedLecturers);
      setAdmins(fetchedAdmins);
      setDbStatusMsg(null);
    } catch (err) {
      console.error("Database sync failed:", err);
      setDbStatusMsg('ข้อมูลบางส่วนล้มเหลวในการซิงค์ กำลังใช้ข้อมูลออฟไลน์');
    } finally {
      setIsDataSyncing(false);
    }
  };

  // Sync databases on app load
  useEffect(() => {
    syncDatabase();
  }, []);

  // Set up Authentication listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setIsAuthLoading(true);
      setAuthError(null);

      if (firebaseUser) {
        const email = firebaseUser.email || '';
        
        // 1. Google Auth Restriction: Must use domain @bu.ac.th
        if (!email.endsWith('@bu.ac.th')) {
          setAuthError('ระบบการเข้าใช้งานนี้สงวนสิทธิ์เฉพาะผู้ใช้โดเมนมหาวิทยาลัยกรุงเทพ (@bu.ac.th) เท่านั้น');
          await signOut(auth);
          setCurrentUser(null);
          setUserProfile(null);
          setIsAuthLoading(false);
          return;
        }

        setCurrentUser(firebaseUser);

        // 2. Refresh lists to get the newest definitions before resolving role
        const refreshedAdmins = await fetchAdminsFromDb();
        const refreshedLecturers = await fetchLecturersFromDb();
        setAdmins(refreshedAdmins);
        setLecturers(refreshedLecturers);

        // 3. Resolve user role
        // A. Check if user is Admin (by database entries or default developer email)
        const existingAdmin = refreshedAdmins.find(a => a.email.toLowerCase() === email.toLowerCase());
        let matchedAdmin = existingAdmin || 
                             (email.toLowerCase() === 'walailuk.p@bu.ac.th' ? {
                               id: firebaseUser.uid,
                               employeeId: '999999',
                               name: firebaseUser.displayName || 'ดร.วลัยลักษณ์ ปลื้มจิต',
                               position: 'ผู้บริหารระบบวิเคราะห์ข้อมูล',
                               department: 'ฝ่ายประกันคุณภาพการตัดสินใจ',
                               email: email,
                               internalPhone: '8888'
                             } : null);

        if (matchedAdmin) {
          // If they were not yet in the admins collection (e.g. walailuk.p default fallback), save them
          if (matchedAdmin.id !== firebaseUser.uid) {
            const oldId = matchedAdmin.id;
            matchedAdmin.id = firebaseUser.uid;
            if (oldId) {
              await deleteAdminFromDb(oldId);
            }
            await saveAdminToDb(matchedAdmin);
            const updatedAdmins = await fetchAdminsFromDb();
            setAdmins(updatedAdmins);
          } else {
            if (!refreshedAdmins.some(a => a.id === firebaseUser.uid)) {
              await saveAdminToDb(matchedAdmin);
              setAdmins(prev => [...prev.filter(a => a.id !== matchedAdmin.id), matchedAdmin]);
            }
          }

          setUserProfile({
            uid: firebaseUser.uid,
            email,
            name: matchedAdmin.name,
            photoURL: firebaseUser.photoURL || undefined,
            role: 'admin',
            employeeData: matchedAdmin
          });
          setIsAuthLoading(false);
          return;
        }

        // B. Check if user is in Lecturer database
        const matchedLecturer = refreshedLecturers.find(l => l.email.toLowerCase() === email.toLowerCase());
        if (matchedLecturer) {
          // Migrate lecturer document ID if it doesn't match Google Auth UID so security rules work perfectly.
          if (matchedLecturer.id !== firebaseUser.uid) {
            const oldId = matchedLecturer.id;
            matchedLecturer.id = firebaseUser.uid;
            
            if (oldId) {
              await deleteLecturerFromDb(oldId);
            }
            await saveLecturerToDb(matchedLecturer);
            
            const updatedLecturers = await fetchLecturersFromDb();
            setLecturers(updatedLecturers);
          }

          setUserProfile({
            uid: firebaseUser.uid,
            email,
            name: matchedLecturer.name,
            photoURL: firebaseUser.photoURL || undefined,
            role: 'lecturer',
            employeeData: matchedLecturer
          });
          setIsAuthLoading(false);
          return;
        }

        // C. New user auto-registration (Auto-fills lecturer profile)
        // "อาจารย์: เข้าสู่ระบบด้วย Google Account เฉพาะโดเมน @bu.ac.th เท่านั้น (ระบบจะดึงข้อมูลจากฐานข้อมูลรายชื่ออาจารย์...ให้อัตโนมัติ)"
        const newLecturer: Lecturer = {
          id: firebaseUser.uid,
          employeeId: `105${Math.floor(100 + Math.random() * 900)}`,
          name: firebaseUser.displayName || 'อาจารย์มหาวิทยาลัยกรุงเทพ',
          position: 'อาจารย์ประจำคณะ',
          department: 'คณะเทคโนโลยีสารสนเทศและนวัตกรรม',
          email: email,
          internalPhone: '-',
          allowedFaculties: ['คณะเทคโนโลยีสารสนเทศและนวัตกรรม'] // Default access to their dept faculty
        };

        try {
          await saveLecturerToDb(newLecturer);
          setLecturers(prev => [...prev, newLecturer]);
          setUserProfile({
            uid: firebaseUser.uid,
            email,
            name: newLecturer.name,
            photoURL: firebaseUser.photoURL || undefined,
            role: 'lecturer',
            employeeData: newLecturer
          });
        } catch (regErr) {
          console.error("Auto-registration of lecturer failed:", regErr);
          // Fallback to local session
          setUserProfile({
            uid: firebaseUser.uid,
            email,
            name: newLecturer.name,
            photoURL: firebaseUser.photoURL || undefined,
            role: 'lecturer',
            employeeData: newLecturer
          });
        }

      } else {
        setCurrentUser(null);
        setUserProfile(null);
      }
      setIsAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Google Login popup
  const handleGoogleLogin = async () => {
    setIsAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error("Login popup failed:", err);
      setAuthError('เกิดข้อผิดพลาดในการเชื่อมต่อหน้าต่างยืนยันตัวตน Google');
      setIsAuthLoading(false);
    }
  };

  // Logout trigger
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setActiveTab('dashboard');
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };

  // --- DATABASE EVENT HANDLERS ---
  
  // Student Handlers
  const handleAddStudent = async (student: Student) => {
    await saveStudentToDb(student);
    setStudents(prev => [student, ...prev.filter(s => s.id !== student.id)]);
  };

  const handleUpdateStudent = async (student: Student) => {
    await saveStudentToDb(student);
    setStudents(prev => prev.map(s => s.id === student.id ? student : s));
  };

  const handleDeleteStudent = async (id: string) => {
    await deleteStudentFromDb(id);
    setStudents(prev => prev.filter(s => s.id !== id));
  };

  const handleBulkAddStudents = async (newStudents: Student[]) => {
    for (const s of newStudents) {
      await saveStudentToDb(s);
    }
    // Refresh
    const refreshed = await fetchStudentsFromDb();
    setStudents(refreshed);
  };

  // Lecturer Handlers
  const handleAddLecturer = async (lecturer: Lecturer) => {
    await saveLecturerToDb(lecturer);
    setLecturers(prev => [lecturer, ...prev.filter(l => l.id !== lecturer.id)]);
  };

  const handleUpdateLecturer = async (lecturer: Lecturer) => {
    await saveLecturerToDb(lecturer);
    setLecturers(prev => prev.map(l => l.id === lecturer.id ? lecturer : l));
  };

  const handleDeleteLecturer = async (id: string) => {
    await deleteLecturerFromDb(id);
    setLecturers(prev => prev.filter(l => l.id !== id));
  };

  const handleBulkAddLecturers = async (newLecturers: Lecturer[]) => {
    for (const l of newLecturers) {
      await saveLecturerToDb(l);
    }
    const refreshed = await fetchLecturersFromDb();
    setLecturers(refreshed);
  };

  // Admin Handlers
  const handleAddAdmin = async (admin: AdminUser) => {
    await saveAdminToDb(admin);
    setAdmins(prev => [admin, ...prev.filter(a => a.id !== admin.id)]);
  };

  const handleUpdateAdmin = async (admin: AdminUser) => {
    await saveAdminToDb(admin);
    setAdmins(prev => prev.map(a => a.id === admin.id ? admin : a));
  };

  const handleDeleteAdmin = async (id: string) => {
    await deleteAdminFromDb(id);
    setAdmins(prev => prev.filter(a => a.id !== id));
  };

  // Seeding button handler (Admin tool to instantly seed Firestore)
  const [isSeeding, setIsSeeding] = useState(false);
  const handleSeedDatabase = async () => {
    if (!confirm('ต้องการล้างฐานข้อมูลเดิมและนำเข้าตัวอย่างข้อมูลนักศึกษาและสิทธิ์อาจารย์ของ ม.กรุงเทพ ทันทีหรือไม่?')) {
      return;
    }
    setIsSeeding(true);
    try {
      const res = await seedFirestore();
      if (res.success) {
        alert(`นำเข้าฐานข้อมูลตัวอย่าง ม.กรุงเทพ เรียบร้อยแล้วจำนวน ${res.count} แถวข้อมูล`);
        await syncDatabase();
      } else {
        alert(`การนำเข้าล้มเหลว: ${res.error}`);
      }
    } catch (err: any) {
      alert(`ข้อผิดพลาด: ${err?.message || String(err)}`);
    } finally {
      setIsSeeding(false);
    }
  };

  // Restricted list of faculties based on active profile (if Lecturer)
  const allowedFacultiesForDashboard = useMemo(() => {
    if (!userProfile) return [];
    if (userProfile.role === 'admin') return []; // Admins see everything
    return userProfile.employeeData?.allowedFaculties || [];
  }, [userProfile]);

  return (
    <div className="min-h-screen bg-background-custom flex flex-col font-sans text-text-main antialiased" id="main-application-view">
      
      {/* Top Banner / Nav Header (HIDDEN IN PRINT) */}
      <header className="bg-white text-slate-800 sticky top-0 z-40 border-b border-slate-200/80 no-print" id="top-application-header">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-lg shadow-sm">
              BU
            </div>
            <div>
              <h1 className="text-sm md:text-base font-bold tracking-tight text-primary">Student Analytics</h1>
              <span className="text-[10px] text-slate-500 block -mt-0.5 font-semibold">BANGKOK UNIVERSITY</span>
            </div>
          </div>

          {/* Sync status or user details */}
          <div className="flex items-center gap-3 md:gap-5">
            {dbStatusMsg && (
              <span className="text-xs bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-lg hidden sm:inline-block font-medium animate-pulse">
                {dbStatusMsg}
              </span>
            )}

            {userProfile ? (
              <div className="flex items-center gap-3">
                {/* User Info Capsule */}
                <div className="text-right hidden sm:block">
                  <span className="text-xs font-bold block text-slate-800">{userProfile.name}</span>
                  <span className="text-[10px] text-slate-500 block font-semibold">
                    {userProfile.role === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'อาจารย์ประจำคณะ'}
                  </span>
                </div>
                
                {/* Profile Picture */}
                {userProfile.photoURL ? (
                  <img 
                    src={userProfile.photoURL} 
                    alt={userProfile.name} 
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full border-2 border-slate-200 shadow-xs" 
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-secondary text-white font-bold text-sm flex items-center justify-center border-2 border-slate-200">
                    {userProfile.name[0]}
                  </div>
                )}

                {/* Signout button */}
                <button
                  onClick={handleSignOut}
                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-all cursor-pointer border border-slate-200"
                  title="ออกจากระบบ"
                  id="btn-logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="text-xs bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-semibold">
                สิทธิ์ระดับสาธารณะ (จำกัดการแสดงผล)
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Core Body */}
      {isAuthLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-20" id="auth-loading-screen">
          <RefreshCw className="w-8 h-8 text-secondary animate-spin mb-3" />
          <p className="text-sm text-text-sub font-semibold">กำลังเชื่อมต่อฐานข้อมูลความปลอดภัยสถิติ...</p>
        </div>
      ) : !currentUser ? (
        
        // --- 1. LANDING & LOGIN PAGE (If user is not logged in) ---
        <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-12 flex flex-col justify-center" id="landing-login-page">
          
          <div className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden grid grid-cols-1 md:grid-cols-12">
            
            {/* Visual/Marketing half */}
            <div className="bg-primary text-white p-8 md:p-12 md:col-span-5 flex flex-col justify-between relative overflow-hidden">
              {/* Background abstract overlay to resemble modern branding */}
              <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-secondary/20 blur-xl"></div>
              <div className="absolute -left-10 -top-10 w-44 h-44 rounded-full bg-secondary/15 blur-2xl"></div>

              <div className="space-y-4 relative z-10">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-primary font-bold text-lg shadow-md">
                  BU
                </div>
                <h2 className="text-xl md:text-2xl font-bold tracking-tight">ระบบสารสนเทศข้อมูลจำนวนนักศึกษา</h2>
                <p className="text-xs text-white/85 leading-relaxed">
                  รวบรวม จำแนก และวิเคราะห์สถิติจำนวนนักศึกษา มหาวิทยาลัยกรุงเทพ แบบสารสนเทศอัจฉริยะ (Real-time Student Insights)
                </p>
              </div>

              <div className="text-[10px] text-white/50 relative z-10 mt-8 border-t border-white/15 pt-4">
                © {new Date().getFullYear()} มหาวิทยาลัยกรุงเทพ
                <br />
                Bangkok University student analytics panel.
              </div>
            </div>

            {/* Login control half */}
            <div className="p-8 md:p-12 md:col-span-7 flex flex-col justify-center space-y-6 bg-surface-custom">
              <div>
                <h3 className="text-lg md:text-xl font-bold text-slate-800">ลงชื่อเข้าใช้งานระบบ (Single Sign-On)</h3>
                <p className="text-xs text-text-sub mt-1 leading-relaxed">
                  กรุณายืนยันตัวตนผ่านบัญชี Google องค์กร เพื่อจำแนกสิทธิ์ผู้บริหารหรือผู้สอบทานหลักสูตร
                </p>
              </div>

              {authError && (
                <div className="bg-danger/5 border border-danger/20 p-3.5 rounded-xl flex items-start gap-2.5 text-xs text-danger leading-relaxed animate-pulse">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              {/* Login Button */}
              <button
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl shadow-xs transition-all hover:scale-[1.01] cursor-pointer"
                id="btn-google-sign-in"
              >
                {/* Standard Google Icon using plain SVG */}
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.9h6.6c-.28 1.5-.11 3-.98 4l2.94 2.28c1.72-1.58 2.76-3.9 2.76-6.7c0-.52-.05-1.05-.14-1.63z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.97-1.08 7.96-2.9l-2.94-2.28c-.8.54-1.85.88-3.02.88-2.3 0-4.27-1.58-4.97-3.72l-3.05 2.36C8 21.08 10 24 12 24z" />
                  <path fill="#FBBC05" d="M7.03 15.98c-.18-.54-.28-1.12-.28-1.72s.1-1.18.28-1.72l-3.05-2.36C3.36 11.3 3 12.62 3 14c0 1.38.36 2.7 1.02 3.82l3.01-1.84z" />
                  <path fill="#EA4335" d="M12 5.38c1.77 0 3.35.6 4.6 1.8l3.43-3.43C17.96 1.84 15.24 1 12 1 9.99 1 8 3.92 6.01 7.14l3.05 2.36c.7-2.14 2.67-3.72 4.94-3.72z" stroke="none" />
                </svg>
                <span>เข้าสู่ระบบด้วย @bu.ac.th</span>
              </button>

              <div className="border-t border-slate-100 pt-5 text-center">
                <span className="text-[10px] text-text-sub inline-block bg-slate-100 px-3 py-1 rounded-full font-semibold">
                  🛡️ ปลอดภัยตามมาตรฐาน พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA)
                </span>
              </div>
            </div>

          </div>

          {/* Quick Demo Bypass instructions (Highly functional for previewing without domain limits) */}
          <div className="mt-8 text-center bg-slate-100 border border-slate-200/50 p-5 rounded-2xl max-w-xl mx-auto space-y-2">
            <h4 className="text-xs font-bold text-slate-800 flex items-center justify-center gap-1">
              <Sparkles className="w-4 h-4 text-warning" />
              <span>โหมดทดสอบพิเศษ (Demo Developer Login Bypass)</span>
            </h4>
            <p className="text-[11px] text-text-sub leading-relaxed">
              หากคุณต้องการทดลองฟังก์ชันระดับสูงของ <strong>ผู้ดูแลระบบ (Admin)</strong> เพื่อประเมินผลการใช้งาน โดยไม่มีอีเมลโดเมน <code className="bg-slate-200 px-1 rounded">@bu.ac.th</code> สามารถเข้าสู่ระบบทดสอบจำลองได้ทันทีด้านล่าง:
            </p>
            <button
              onClick={async () => {
                setIsAuthLoading(true);
                // Simulate a mock auth state with admin details
                const devUser: UserProfile = {
                  uid: "dev_admin_uid_101",
                  email: "walailuk.p@bu.ac.th",
                  name: "ดร.วลัยลักษณ์ ปลื้มจิต (ผู้บริหารแอดมิน)",
                  role: "admin",
                  employeeData: {
                    id: "walailuk_p_bu_ac_th",
                    employeeId: "999999",
                    name: "ดร.วลัยลักษณ์ ปลื้มจิต (ผู้บริหารแอดมิน)",
                    position: "ผู้บริหารระบบวิเคราะห์ข้อมูล",
                    department: "ฝ่ายประกันคุณภาพและการตัดสินใจ",
                    email: "walailuk.p@bu.ac.th",
                    internalPhone: "8888"
                  }
                };
                setCurrentUser({ email: "walailuk.p@bu.ac.th", displayName: "ดร.วลัยลักษณ์ ปลื้มจิต" } as any);
                setUserProfile(devUser);
                setIsAuthLoading(false);
              }}
              className="bg-primary hover:bg-primary/95 text-white font-bold text-xs py-2 px-4 rounded-lg shadow-xs cursor-pointer inline-flex items-center gap-1"
              id="btn-bypass-login"
            >
              <Key className="w-3.5 h-3.5 text-warning" />
              <span>เข้าสู่ระบบจำลอง (แอดมินวลัยลักษณ์)</span>
            </button>
          </div>

        </div>
      ) : (
        
        // --- 2. AUTHENTICATED SYSTEM LAYOUT ---
        <div className="flex-1 flex flex-col">
          
          {/* Main Content Area Wrapper */}
          <div className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-6 py-6 flex flex-col lg:flex-row gap-6">
            
            {/* Sidebar Controls (HIDDEN IN PRINT) */}
            <aside className="w-full lg:w-60 shrink-0 no-print" id="navigation-sidebar">
              
              <div className="bg-primary text-white rounded-2xl border border-secondary/10 p-4 space-y-5 sticky top-20 shadow-md">
                
                {/* Profile Pill */}
                <div className="pb-4 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-white font-bold border border-white/5">
                      BU
                    </div>
                    <div>
                      <span className="text-xs font-bold block truncate max-w-[140px] text-white">{userProfile?.name}</span>
                      <span className="text-[10px] text-white/60 font-semibold flex items-center gap-1 mt-0.5">
                        {userProfile?.role === 'admin' ? (
                          <span className="text-amber-300 bg-amber-500/15 border border-amber-500/10 px-1.5 py-0.2 rounded-sm font-bold">แอดมินระบบ</span>
                        ) : (
                          <span className="text-blue-300 bg-blue-500/15 border border-blue-500/10 px-1.5 py-0.2 rounded-sm font-bold">อาจารย์</span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Nav Links */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-white/40 block px-2.5 mb-2 uppercase tracking-wider">
                    เมนูสถิติและรายงาน
                  </span>
                  
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      activeTab === 'dashboard' 
                        ? 'bg-white/10 text-white border-r-4 border-secondary opacity-100' 
                        : 'text-white/70 hover:bg-white/5 hover:text-white hover:border-r-4 hover:border-secondary/40 opacity-80 hover:opacity-100'
                    }`}
                    id="sidebar-nav-dashboard"
                  >
                    <div className="flex items-center gap-3">
                      <LayoutDashboard className="w-4 h-4 shrink-0" />
                      <span>แผง Dashboard</span>
                    </div>
                  </button>

                  {userProfile?.role === 'admin' && (
                    <>
                      <span className="text-[10px] font-bold text-white/40 block px-2.5 pt-4 mb-2 uppercase tracking-wider">
                        การจัดการข้อมูลระบบ (แอดมิน)
                      </span>

                      <button
                        onClick={() => setActiveTab('students')}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          activeTab === 'students' 
                            ? 'bg-white/10 text-white border-r-4 border-secondary opacity-100' 
                            : 'text-white/70 hover:bg-white/5 hover:text-white hover:border-r-4 hover:border-secondary/40 opacity-80 hover:opacity-100'
                        }`}
                        id="sidebar-nav-students"
                      >
                        <div className="flex items-center gap-3">
                          <Database className="w-4 h-4 shrink-0" />
                          <span>ฐานข้อมูลนักศึกษา</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveTab('lecturers')}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          activeTab === 'lecturers' 
                            ? 'bg-white/10 text-white border-r-4 border-secondary opacity-100' 
                            : 'text-white/70 hover:bg-white/5 hover:text-white hover:border-r-4 hover:border-secondary/40 opacity-80 hover:opacity-100'
                        }`}
                        id="sidebar-nav-lecturers"
                      >
                        <div className="flex items-center gap-3">
                          <Users className="w-4 h-4 shrink-0" />
                          <span>รายชื่ออาจารย์ & สิทธิ์</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveTab('admins')}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          activeTab === 'admins' 
                            ? 'bg-white/10 text-white border-r-4 border-secondary opacity-100' 
                            : 'text-white/70 hover:bg-white/5 hover:text-white hover:border-r-4 hover:border-secondary/40 opacity-80 hover:opacity-100'
                        }`}
                        id="sidebar-nav-admins"
                      >
                        <div className="flex items-center gap-3">
                          <UserCog className="w-4 h-4 shrink-0" />
                          <span>ผู้ดูแลระบบอื่น ๆ</span>
                        </div>
                      </button>
                    </>
                  )}
                </div>

                {/* Admin Quick Action Button (Database initialization/seeding) */}
                {userProfile?.role === 'admin' && (
                  <div className="pt-4 border-t border-slate-100">
                    <button
                      onClick={handleSeedDatabase}
                      disabled={isSeeding}
                      className="w-full flex items-center justify-center gap-2 bg-amber-50 hover:bg-amber-100/80 text-amber-800 border border-amber-200 font-bold text-xs py-2 px-3 rounded-lg transition-colors cursor-pointer"
                      id="btn-seed-data"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-amber-600 ${isSeeding ? 'animate-spin' : ''}`} />
                      <span>{isSeeding ? 'กำลังล้างและนำเข้า...' : 'เตรียมข้อมูลเริ่มต้นใหม่'}</span>
                    </button>
                  </div>
                )}

              </div>

            </aside>

            {/* Central Work Space Component */}
            <main className="flex-1 min-w-0">
              {activeTab === 'dashboard' && (
                <Dashboard 
                  students={students} 
                  allowedFaculties={allowedFacultiesForDashboard} 
                  userProfile={userProfile}
                />
              )}

              {activeTab === 'students' && userProfile?.role === 'admin' && (
                <StudentManager 
                  students={students}
                  onAddStudent={handleAddStudent}
                  onUpdateStudent={handleUpdateStudent}
                  onDeleteStudent={handleDeleteStudent}
                  onBulkAddStudents={handleBulkAddStudents}
                />
              )}

              {activeTab === 'lecturers' && userProfile?.role === 'admin' && (
                <LecturerManager 
                  lecturers={lecturers}
                  onAddLecturer={handleAddLecturer}
                  onUpdateLecturer={handleUpdateLecturer}
                  onDeleteLecturer={handleDeleteLecturer}
                  onBulkAddLecturers={handleBulkAddLecturers}
                />
              )}

              {activeTab === 'admins' && userProfile?.role === 'admin' && (
                <AdminManager 
                  admins={admins}
                  onAddAdmin={handleAddAdmin}
                  onUpdateAdmin={handleUpdateAdmin}
                  onDeleteAdmin={handleDeleteAdmin}
                  currentUserEmail={userProfile.email}
                />
              )}
            </main>

          </div>

        </div>
      )}

      {/* Persistent Footer (HIDDEN IN PRINT) */}
      <footer className="bg-white border-t border-slate-100 py-6 text-center text-xs text-text-sub no-print" id="persistent-footer">
        <div className="max-w-7xl mx-auto px-4">
          <p className="font-medium text-slate-500">ระบบนำเสนอสารสนเทศสถิติจำนวนนักศึกษา มหาวิทยาลัยกรุงเทพ (BU Student Analytics Panel)</p>
          <p className="mt-1 font-mono text-[10px]">สำนักคอมพิวเตอร์ร่วมกับฝ่ายวิชาการ มหาวิทยาลัยกรุงเทพ • คุ้มครองความปลอดภัยด้วย Google Identity & Firestore Security rules</p>
        </div>
      </footer>

    </div>
  );
}
