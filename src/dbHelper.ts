import { collection, getDocs, doc, setDoc, deleteDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from './firebase';
import { Student, Lecturer, AdminUser } from './types';
import { INITIAL_STUDENTS, INITIAL_LECTURERS, INITIAL_ADMINS } from './mockData';

// Helper to determine if we are in fallback mode
let isFallbackMode = false;

// Track deleted IDs in localStorage to ensure deletions are permanent even if Firestore write/delete fails or runs in Demo Bypass mode
const trackDeletedIdLocal = (collectionName: string, id: string) => {
  const key = `bu_student_analytics_deleted_${collectionName}`;
  const stored = localStorage.getItem(key);
  const deletedIds: string[] = stored ? JSON.parse(stored) : [];
  if (!deletedIds.includes(id)) {
    deletedIds.push(id);
    localStorage.setItem(key, JSON.stringify(deletedIds));
  }
};

const removeDeletedIdLocal = (collectionName: string, id: string) => {
  const key = `bu_student_analytics_deleted_${collectionName}`;
  const stored = localStorage.getItem(key);
  if (stored) {
    const deletedIds: string[] = JSON.parse(stored);
    const updated = deletedIds.filter(d => d !== id);
    localStorage.setItem(key, JSON.stringify(updated));
  }
};

export const clearDeletedIdsLocal = () => {
  localStorage.removeItem('bu_student_analytics_deleted_students');
  localStorage.removeItem('bu_student_analytics_deleted_lecturers');
  localStorage.removeItem('bu_student_analytics_deleted_admins');
};

const getCollectionSafe = async <T>(collectionName: string, mockFallback: T[]): Promise<T[]> => {
  // Get locally deleted IDs to filter
  const deletedKey = `bu_student_analytics_deleted_${collectionName}`;
  const deletedStored = localStorage.getItem(deletedKey);
  const deletedIds: string[] = deletedStored ? JSON.parse(deletedStored) : [];

  try {
    const colRef = collection(db, collectionName);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      console.log(`Collection ${collectionName} is empty, using memory fallback or local storage.`);
      // Check local storage
      const stored = localStorage.getItem(`bu_student_analytics_${collectionName}`);
      if (stored) {
        const localList: T[] = JSON.parse(stored);
        return localList.filter((item: any) => !deletedIds.includes(item.id));
      }
      return mockFallback.filter((item: any) => !deletedIds.includes(item.id));
    }
    const data: T[] = [];
    snapshot.forEach((doc) => {
      data.push({ id: doc.id, ...doc.data() } as unknown as T);
    });
    // Filter out deleted IDs
    return data.filter((item: any) => !deletedIds.includes(item.id));
  } catch (error) {
    console.warn(`Error fetching ${collectionName} from Firestore, switching to local state:`, error);
    isFallbackMode = true;
    const stored = localStorage.getItem(`bu_student_analytics_${collectionName}`);
    if (stored) {
      const localList: T[] = JSON.parse(stored);
      return localList.filter((item: any) => !deletedIds.includes(item.id));
    }
    return mockFallback.filter((item: any) => !deletedIds.includes(item.id));
  }
};

const saveToLocalStorage = <T>(collectionName: string, data: T[]) => {
  localStorage.setItem(`bu_student_analytics_${collectionName}`, JSON.stringify(data));
};

export const fetchStudentsFromDb = async (): Promise<Student[]> => {
  const data = await getCollectionSafe<Student>('students', INITIAL_STUDENTS);
  saveToLocalStorage('students', data);
  return data;
};

export const saveStudentToDb = async (student: Student): Promise<void> => {
  const stored = localStorage.getItem('bu_student_analytics_students');
  let current: Student[] = stored ? JSON.parse(stored) : INITIAL_STUDENTS;
  const updated = current.filter(s => s.id !== student.id);
  updated.push(student);
  saveToLocalStorage('students', updated);
  removeDeletedIdLocal('students', student.id);

  try {
    const docRef = doc(db, 'students', student.id);
    await setDoc(docRef, {
      academicYear: student.academicYear,
      semester: student.semester,
      educationLevel: student.educationLevel,
      faculty: student.faculty,
      program: student.program,
      status: student.status,
      nationality: student.nationality,
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Failed to write student to Firestore:", error);
  }
};

export const deleteStudentFromDb = async (id: string): Promise<void> => {
  const stored = localStorage.getItem('bu_student_analytics_students');
  let current: Student[] = stored ? JSON.parse(stored) : INITIAL_STUDENTS;
  const updated = current.filter(s => s.id !== id);
  saveToLocalStorage('students', updated);
  trackDeletedIdLocal('students', id);

  try {
    const docRef = doc(db, 'students', id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Failed to delete student from Firestore:", error);
  }
};

export const fetchLecturersFromDb = async (): Promise<Lecturer[]> => {
  const data = await getCollectionSafe<Lecturer>('lecturers', INITIAL_LECTURERS);
  saveToLocalStorage('lecturers', data);
  return data;
};

export const saveLecturerToDb = async (lecturer: Lecturer): Promise<void> => {
  const stored = localStorage.getItem('bu_student_analytics_lecturers');
  let current: Lecturer[] = stored ? JSON.parse(stored) : INITIAL_LECTURERS;
  const updated = current.filter(l => l.id !== lecturer.id);
  updated.push(lecturer);
  saveToLocalStorage('lecturers', updated);
  removeDeletedIdLocal('lecturers', lecturer.id);

  try {
    const docRef = doc(db, 'lecturers', lecturer.id);
    await setDoc(docRef, {
      employeeId: lecturer.employeeId,
      name: lecturer.name,
      position: lecturer.position,
      department: lecturer.department,
      email: lecturer.email,
      internalPhone: lecturer.internalPhone,
      allowedFaculties: lecturer.allowedFaculties,
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Failed to write lecturer to Firestore:", error);
  }
};

export const deleteLecturerFromDb = async (id: string): Promise<void> => {
  const stored = localStorage.getItem('bu_student_analytics_lecturers');
  let current: Lecturer[] = stored ? JSON.parse(stored) : INITIAL_LECTURERS;
  const updated = current.filter(l => l.id !== id);
  saveToLocalStorage('lecturers', updated);
  trackDeletedIdLocal('lecturers', id);

  try {
    const docRef = doc(db, 'lecturers', id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Failed to delete lecturer from Firestore:", error);
  }
};

export const fetchAdminsFromDb = async (): Promise<AdminUser[]> => {
  const data = await getCollectionSafe<AdminUser>('admins', INITIAL_ADMINS);
  saveToLocalStorage('admins', data);
  return data;
};

export const saveAdminToDb = async (admin: AdminUser): Promise<void> => {
  const stored = localStorage.getItem('bu_student_analytics_admins');
  let current: AdminUser[] = stored ? JSON.parse(stored) : INITIAL_ADMINS;
  const updated = current.filter(a => a.id !== admin.id);
  updated.push(admin);
  saveToLocalStorage('admins', updated);
  removeDeletedIdLocal('admins', admin.id);

  try {
    const docRef = doc(db, 'admins', admin.id);
    await setDoc(docRef, {
      employeeId: admin.employeeId,
      name: admin.name,
      position: admin.position,
      department: admin.department,
      email: admin.email,
      internalPhone: admin.internalPhone,
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Failed to write admin to Firestore:", error);
  }
};

export const deleteAdminFromDb = async (id: string): Promise<void> => {
  const stored = localStorage.getItem('bu_student_analytics_admins');
  let current: AdminUser[] = stored ? JSON.parse(stored) : INITIAL_ADMINS;
  const updated = current.filter(a => a.id !== id);
  saveToLocalStorage('admins', updated);
  trackDeletedIdLocal('admins', id);

  try {
    const docRef = doc(db, 'admins', id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Failed to delete admin from Firestore:", error);
  }
};

// Seeding function to initialize Firestore with rich mock data
export const seedFirestore = async (): Promise<{ success: boolean, count: number, error?: string }> => {
  try {
    console.log("Seeding initial data to Firestore...");
    clearDeletedIdsLocal();
    
    // Seed Admins
    for (const admin of INITIAL_ADMINS) {
      const docRef = doc(db, 'admins', admin.id);
      await setDoc(docRef, admin);
    }
    
    // Seed Lecturers
    for (const lecturer of INITIAL_LECTURERS) {
      const docRef = doc(db, 'lecturers', lecturer.id);
      await setDoc(docRef, lecturer);
    }
    
    // Seed Students (use batch writing or single writes)
    let count = 0;
    for (const student of INITIAL_STUDENTS) {
      const docRef = doc(db, 'students', student.id);
      await setDoc(docRef, student);
      count++;
    }

    return { success: true, count };
  } catch (error: any) {
    console.error("Seeding Firestore failed:", error);
    return { success: false, count: 0, error: error?.message || String(error) };
  }
};
