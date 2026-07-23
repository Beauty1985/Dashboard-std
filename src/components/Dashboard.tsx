import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { 
  Filter, RotateCcw, Download, Printer, Users, GraduationCap, 
  AlertCircle, ShieldCheck, HelpCircle, FileText, Globe, BookOpen 
} from 'lucide-react';
import { Student } from '../types';
import { exportStudentsToCSV } from '../utils/csv';
import { 
  AVAILABLE_FACULTIES, AVAILABLE_PROGRAMS_BY_FACULTY, AVAILABLE_LEVELS, 
  AVAILABLE_STATUSES, AVAILABLE_NATIONALITIES, AVAILABLE_SEMESTERS, AVAILABLE_YEARS 
} from '../mockData';

interface DashboardProps {
  students: Student[];
  allowedFaculties: string[]; // Restricted faculties for lecturers (if empty, allows all)
  userProfile?: any;
}

export default function Dashboard({ students, allowedFaculties, userProfile }: DashboardProps) {
  // Filters State
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [selectedSemester, setSelectedSemester] = useState<string>('All');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [selectedFaculty, setSelectedFaculty] = useState<string>('All');
  const [selectedProgram, setSelectedProgram] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedNationality, setSelectedNationality] = useState<string>('All');

  // Print Mode State
  const [isPrintModeActive, setIsPrintModeActive] = useState(false);

  // Filter faculties based on lecturer authorization
  const visibleFaculties = useMemo(() => {
    if (allowedFaculties.length === 0) return AVAILABLE_FACULTIES;
    return allowedFaculties;
  }, [allowedFaculties]);

  // Adjust faculty selection if not allowed
  React.useEffect(() => {
    if (selectedFaculty !== 'All' && visibleFaculties.length > 0 && !visibleFaculties.includes(selectedFaculty)) {
      setSelectedFaculty('All');
    }
  }, [visibleFaculties, selectedFaculty]);

  // Filter programs based on selected faculty
  const availablePrograms = useMemo(() => {
    if (selectedFaculty === 'All') {
      // Return all programs across all allowed faculties
      return Object.entries(AVAILABLE_PROGRAMS_BY_FACULTY)
        .filter(([fac]) => visibleFaculties.includes(fac))
        .flatMap(([_, prog]) => prog);
    }
    return AVAILABLE_PROGRAMS_BY_FACULTY[selectedFaculty] || [];
  }, [selectedFaculty, visibleFaculties]);

  // Reset selected program if it's not valid for the current faculty
  React.useEffect(() => {
    if (selectedProgram !== 'All' && !availablePrograms.includes(selectedProgram)) {
      setSelectedProgram('All');
    }
  }, [selectedProgram, availablePrograms]);

  // Filter students based on state selection
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      // 1. Authorization check
      if (visibleFaculties.length > 0 && !visibleFaculties.includes(s.faculty)) {
        return false;
      }
      // 2. Selectable Filters
      if (selectedYear !== 'All' && s.academicYear !== selectedYear) return false;
      if (selectedSemester !== 'All' && s.semester !== selectedSemester) return false;
      if (selectedLevel !== 'All' && s.educationLevel !== selectedLevel) return false;
      if (selectedFaculty !== 'All' && s.faculty !== selectedFaculty) return false;
      if (selectedProgram !== 'All' && s.program !== selectedProgram) return false;
      if (selectedStatus !== 'All' && s.status !== selectedStatus) return false;
      if (selectedNationality !== 'All' && s.nationality !== selectedNationality) return false;
      
      return true;
    });
  }, [students, visibleFaculties, selectedYear, selectedSemester, selectedLevel, selectedFaculty, selectedProgram, selectedStatus, selectedNationality]);

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedYear('All');
    setSelectedSemester('All');
    setSelectedLevel('All');
    setSelectedFaculty('All');
    setSelectedProgram('All');
    setSelectedStatus('All');
    setSelectedNationality('All');
  };

  // Metric Computations
  const totalCount = filteredStudents.length;
  const activeCount = filteredStudents.filter(s => s.status === 'ปกติ').length;
  const graduatedCount = filteredStudents.filter(s => s.status === 'สำเร็จการศึกษา').length;
  const leaveOrOtherCount = filteredStudents.filter(s => s.status === 'ลาพัก' || s.status === 'พ้นสภาพ').length;

  // Pie chart data: Status breakdown
  const statusChartData = useMemo(() => {
    const counts: { [key: string]: number } = {};
    filteredStudents.forEach(s => {
      counts[s.status] = (counts[s.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filteredStudents]);

  // Pie chart data: Faculty distribution
  const facultyChartData = useMemo(() => {
    const counts: { [key: string]: number } = {};
    filteredStudents.forEach(s => {
      counts[s.faculty] = (counts[s.faculty] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredStudents]);

  // Semester comparison chart data (Comparing Semesters for Selected Academic Years)
  // X-axis: Semesters (1, 2, Summer)
  // Series: Different years, showing total students
  const semesterComparisonData = useMemo(() => {
    const semesters = ['1', '2', 'ฤดูร้อน'];
    // Find unique years in current filtered set
    const years = selectedYear === 'All' ? ['2565', '2566', '2567'] : [selectedYear];
    
    return semesters.map(sem => {
      const entry: { semester: string; [key: string]: any } = { 
        semester: sem === 'ฤดูร้อน' ? 'ภาคฤดูร้อน' : `ภาคการศึกษาที่ ${sem}` 
      };
      
      years.forEach(yr => {
        const count = filteredStudents.filter(s => s.academicYear === yr && s.semester === sem).length;
        entry[`ปี ${yr}`] = count;
      });
      
      return entry;
    });
  }, [filteredStudents, selectedYear]);

  // Nationality Distribution
  const nationalityChartData = useMemo(() => {
    const counts: { [key: string]: number } = {};
    filteredStudents.forEach(s => {
      counts[s.nationality] = (counts[s.nationality] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filteredStudents]);

  // Excel/CSV Data Export trigger
  const handleCSVExport = () => {
    exportStudentsToCSV(filteredStudents);
  };

  // Browser Print Trigger for Beautiful PDF with Multi-Stage Sandbox Fallbacks
  const handlePrintPDF = () => {
    setIsPrintModeActive(true);
    setTimeout(() => {
      try {
        window.print();
      } catch (e) {
        console.warn("Direct window.print() failed or was blocked by sandbox.", e);
      }
    }, 500);
  };

  // Colors for Chart Elements matching BU Brand Palette
  const BU_CHART_COLORS = ['#1E3A5F', '#2563EB', '#16A34A', '#F59E0B', '#DC2626', '#9333EA', '#14B8A6'];

  if (isPrintModeActive) {
    return (
      <div className="fixed inset-0 z-50 bg-white overflow-y-auto p-6 md:p-12 font-sans text-black animate-fade-in" id="print-preview-mode-overlay">
        {/* Banner with directions (HIDDEN WHEN ACTUALLY PRINTING) */}
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 no-print mb-8 shadow-xs">
          <div className="flex items-start gap-3">
            <Printer className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-800">
              <span className="font-bold block text-sm">🖨️ โหมดเตรียมพิมพ์รายงาน (Print Preview Mode)</span>
              <p className="mt-1 leading-relaxed">
                เนื่องจากการรันแอปพลิเคชันภายในหน้าต่างจำลองของ AI Studio จะบล็อกคำสั่งพิมพ์อัตโนมัติของเบราว์เซอร์ เพื่อความปลอดภัย <strong>กรุณากดปุ่มสั่งพิมพ์ด้วยคีย์บอร์ดของท่าน:</strong>
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <kbd className="bg-white px-2 py-0.5 border border-amber-300 rounded shadow-xs font-semibold font-mono text-[10px]">Ctrl + P</kbd>
                <span>(สำหรับ Windows) หรือ</span>
                <kbd className="bg-white px-2 py-0.5 border border-amber-300 rounded shadow-xs font-semibold font-mono text-[10px]">Cmd + P</kbd>
                <span>(สำหรับ Mac) เพื่อเปิดกล่องสั่งพิมพ์หรือบันทึกเป็น PDF ได้อย่างสมบูรณ์แบบ</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setIsPrintModeActive(false)}
            className="bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer shrink-0"
            id="btn-exit-print-preview"
          >
            ออกจากการพิมพ์
          </button>
        </div>

        {/* Real Print Document Content */}
        <div className="space-y-6 max-w-5xl mx-auto" id="printable-report-document">
          {/* Header of printed report */}
          <div className="border-b-2 border-slate-900 pb-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">BU STUDENT ANALYTICS REPORT</h1>
              <p className="text-xs text-slate-600 mt-1 uppercase tracking-wider font-semibold">รายงานสารสนเทศข้อมูลจำนวนนักศึกษา มหาวิทยาลัยกรุงเทพ</p>
              <p className="text-[10px] text-slate-500 mt-0.5">
                พิมพ์โดย: {userProfile?.name || 'ดร.วลัยลักษณ์ ปลื้มจิต'} • วันที่พิมพ์: {new Date().toLocaleDateString('th-TH')} {new Date().toLocaleTimeString('th-TH')}
              </p>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold text-primary block tracking-tight">BANGKOK UNIVERSITY</span>
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Decision Support System</span>
            </div>
          </div>

          {/* Active Filter Criteria Badge line */}
          <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg text-xs grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div><span className="text-slate-500 font-semibold block mb-0.5">ปีการศึกษา:</span> <span className="font-bold text-slate-800">{selectedYear === 'All' ? 'ทุกปีการศึกษา' : `ปีการศึกษา ${selectedYear}`}</span></div>
            <div><span className="text-slate-500 font-semibold block mb-0.5">ภาคการศึกษา:</span> <span className="font-bold text-slate-800">{selectedSemester === 'All' ? 'ทุกภาคการศึกษา' : `ภาคเรียนที่ ${selectedSemester}`}</span></div>
            <div><span className="text-slate-500 font-semibold block mb-0.5">ระดับการศึกษา:</span> <span className="font-bold text-slate-800">{selectedLevel === 'All' ? 'ทุกระดับชั้น' : selectedLevel}</span></div>
            <div><span className="text-slate-500 font-semibold block mb-0.5">สถานภาพ:</span> <span className="font-bold text-slate-800">{selectedStatus === 'All' ? 'ทุกสถานภาพ' : selectedStatus}</span></div>
            <div className="col-span-2 sm:col-span-4 border-t border-slate-200 pt-2 mt-1"><span className="text-slate-500 font-semibold">คณะวิชาที่เลือก:</span> <span className="font-bold text-slate-800">{selectedFaculty === 'All' ? 'ทุกคณะวิชาที่ได้รับอนุญาต' : selectedFaculty}</span></div>
          </div>

          {/* Key Metrics cards in print layout */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="border border-slate-200 p-4 rounded-xl bg-slate-50/50">
              <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">จำนวนนักศึกษาทั้งหมด</span>
              <span className="text-2xl font-extrabold text-slate-800 mt-1 block">{totalCount.toLocaleString()} <span className="text-xs font-normal text-slate-500">คน</span></span>
            </div>
            <div className="border border-slate-200 p-4 rounded-xl bg-slate-50/50">
              <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">สถานะปกติ (Active)</span>
              <span className="text-2xl font-extrabold text-success mt-1 block">{activeCount.toLocaleString()} <span className="text-xs font-normal text-slate-500">คน</span></span>
            </div>
            <div className="border border-slate-200 p-4 rounded-xl bg-slate-50/50">
              <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">สำเร็จการศึกษา</span>
              <span className="text-2xl font-extrabold text-secondary mt-1 block">{graduatedCount.toLocaleString()} <span className="text-xs font-normal text-slate-500">คน</span></span>
            </div>
            <div className="border border-slate-200 p-4 rounded-xl bg-slate-50/50">
              <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">ลาพัก / พ้นสภาพ</span>
              <span className="text-2xl font-extrabold text-danger mt-1 block">{leaveOrOtherCount.toLocaleString()} <span className="text-xs font-normal text-slate-500">คน</span></span>
            </div>
          </div>

          {/* Core Table of breakdown */}
          <div className="border border-slate-200 rounded-xl overflow-hidden mt-4">
            <div className="bg-slate-100/80 px-4 py-3 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-xs font-bold text-slate-800">ตารางจำแนกรายละเอียดนักศึกษาตามคณะและหลักสูตร</h2>
              <span className="text-[10px] font-semibold text-slate-500">ทั้งหมด {totalCount} รายการ</span>
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <th className="py-2.5 px-4">คณะวิชา</th>
                  <th className="py-2.5 px-4">หลักสูตร / สาขาวิชา</th>
                  <th className="py-2.5 px-4 text-center">สัญชาติไทย</th>
                  <th className="py-2.5 px-4 text-center">ต่างชาติ</th>
                  <th className="py-2.5 px-4 text-center text-success">สถานะปกติ</th>
                  <th className="py-2.5 px-4 text-center text-secondary">สำเร็จการศึกษา</th>
                  <th className="py-2.5 px-4 text-center font-bold text-primary">ยอดรวม</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {Object.entries(
                  filteredStudents.reduce((acc: { [key: string]: Student[] }, curr) => {
                    const key = `${curr.faculty}|${curr.program}`;
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(curr);
                    return acc;
                  }, {})
                ).map(([key, groupStudents]: [string, Student[]]) => {
                  const [fac, prog] = key.split('|');
                  const thaiCount = groupStudents.filter(s => s.nationality === 'ไทย').length;
                  const foreignCount = groupStudents.filter(s => s.nationality !== 'ไทย').length;
                  const actCount = groupStudents.filter(s => s.status === 'ปกติ').length;
                  const gradCount = groupStudents.filter(s => s.status === 'สำเร็จการศึกษา').length;
                  const total = groupStudents.length;

                  return (
                    <tr key={key} className="bg-white hover:bg-slate-50/50">
                      <td className="py-2 px-4 font-medium text-slate-800">{fac}</td>
                      <td className="py-2 px-4 text-slate-600">{prog}</td>
                      <td className="py-2 px-4 text-center text-slate-600">{thaiCount}</td>
                      <td className="py-2 px-4 text-center text-slate-600">{foreignCount}</td>
                      <td className="py-2 px-4 text-center text-success font-medium">{actCount}</td>
                      <td className="py-2 px-4 text-center text-secondary font-medium">{gradCount}</td>
                      <td className="py-2 px-4 text-center font-bold text-primary bg-slate-50">{total}</td>
                    </tr>
                  );
                })}
                {/* Total row */}
                <tr className="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-300">
                  <td className="py-2.5 px-4 font-bold" colSpan={2}>ยอดรวมทั้งสิ้น (จำแนกตามสิทธิ์ที่เข้าถึงได้)</td>
                  <td className="py-2.5 px-4 text-center">{filteredStudents.filter(s => s.nationality === 'ไทย').length}</td>
                  <td className="py-2.5 px-4 text-center">{filteredStudents.filter(s => s.nationality !== 'ไทย').length}</td>
                  <td className="py-2.5 px-4 text-center text-success">{filteredStudents.filter(s => s.status === 'ปกติ').length}</td>
                  <td className="py-2.5 px-4 text-center text-secondary">{filteredStudents.filter(s => s.status === 'สำเร็จการศึกษา').length}</td>
                  <td className="py-2.5 px-4 text-center font-extrabold text-primary bg-slate-200">{totalCount}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Signature and Quality Assurance section */}
          <div className="mt-16 pt-8 border-t border-dashed border-slate-300 grid grid-cols-2 gap-8 text-center text-xs text-slate-700 max-w-4xl mx-auto">
            <div>
              <div className="h-16"></div>
              <div className="border-b border-slate-400 w-48 mx-auto"></div>
              <p className="mt-2 font-bold">({userProfile?.name || 'ดร.วลัยลักษณ์ ปลื้มจิต'})</p>
              <p className="text-slate-500 mt-1">ผู้บริหารระบบ / ผู้รายงานข้อมูลสถิติ</p>
            </div>
            <div>
              <div className="h-16"></div>
              <div className="border-b border-slate-400 w-48 mx-auto"></div>
              <p className="mt-2 font-bold">(........................................................)</p>
              <p className="text-slate-500 mt-1">คณบดี / ผู้ตรวจพิจารณาคุณภาพหลักสูตร</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="dashboard-view-container">
      {/* Overview/Title Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-xl border border-gray-100 shadow-xs">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-primary flex items-center gap-2" id="title-header">
            <span>BU Student Analytics Dashboard</span>
            {allowedFaculties.length > 0 && (
              <span className="text-xs bg-secondary/10 text-secondary font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                กรองสิทธิ์เฉพาะคณะ
              </span>
            )}
          </h2>
          <p className="text-sm text-text-sub mt-1">
            ระบบวิเคราะห์สถิติจำนวนนักศึกษา มหาวิทยาลัยกรุงเทพ เพื่อการบริหารและประกันคุณภาพการศึกษา
          </p>
        </div>
        
        {/* Actions Button Bar */}
        <div className="flex flex-wrap gap-2 no-print">
          <button
            onClick={handleCSVExport}
            disabled={totalCount === 0}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-medium text-sm py-2 px-4 rounded-lg border border-slate-200 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title="ออกรายงานดิบสําหรับ Excel หรือ Google Sheets"
            id="btn-export-csv"
          >
            <Download className="w-4 h-4" />
            <span>ส่งออก CSV (Excel)</span>
          </button>
          
          <button
            onClick={handlePrintPDF}
            disabled={totalCount === 0}
            className="flex items-center gap-2 bg-primary hover:bg-primary/95 text-white font-medium text-sm py-2 px-4 rounded-lg shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title="พิมพ์หน้าจอวิเคราะห์ข้อมูลหรือบันทึกเป็น PDF"
            id="btn-print-pdf"
          >
            <Printer className="w-4 h-4" />
            <span>พิมพ์รายงาน / PDF</span>
          </button>
        </div>
      </div>

      {/* Filter panel (HIDDEN IN PRINT) */}
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs no-print" id="filters-container">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2 font-medium text-slate-800">
            <Filter className="w-4 h-4 text-secondary" />
            <span>ตัวกรองข้อมูลวิเคราะห์</span>
          </div>
          <button
            onClick={handleResetFilters}
            className="flex items-center gap-1 text-xs text-text-sub hover:text-primary transition-colors cursor-pointer font-medium"
            id="btn-reset-filters"
          >
            <RotateCcw className="w-3 h-3" />
            <span>ล้างตัวกรอง</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Academic Year */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">ปีการศึกษา</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all"
            >
              <option value="All">ทั้งหมด (แสดงเปรียบเทียบ)</option>
              {AVAILABLE_YEARS.map(yr => (
                <option key={yr} value={yr}>ปีการศึกษา {yr}</option>
              ))}
            </select>
          </div>

          {/* Semester */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">ภาคการศึกษา</label>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all"
            >
              <option value="All">ทุกภาคการศึกษา</option>
              {AVAILABLE_SEMESTERS.map(sem => (
                <option key={sem} value={sem}>
                  {sem === 'ฤดูร้อน' ? 'ภาคฤดูร้อน' : `ภาคการศึกษาที่ ${sem}`}
                </option>
              ))}
            </select>
          </div>

          {/* Education Level */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">ระดับการศึกษา</label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all"
            >
              <option value="All">ทุกระดับการศึกษา</option>
              {AVAILABLE_LEVELS.map(lvl => (
                <option key={lvl} value={lvl}>{lvl}</option>
              ))}
            </select>
          </div>

          {/* Faculty */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">คณะวิชา</label>
            <select
              value={selectedFaculty}
              onChange={(e) => setSelectedFaculty(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all"
            >
              <option value="All">ทุกคณะวิชา</option>
              {visibleFaculties.map(fac => (
                <option key={fac} value={fac}>{fac}</option>
              ))}
            </select>
          </div>

          {/* Program */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">หลักสูตร / สาขาวิชา</label>
            <select
              value={selectedProgram}
              onChange={(e) => setSelectedProgram(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all"
            >
              <option value="All">ทุกสาขาวิชา</option>
              {availablePrograms.map(prog => (
                <option key={prog} value={prog}>{prog}</option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">สถานภาพนักศึกษา</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all"
            >
              <option value="All">ทุกสถานภาพ</option>
              {AVAILABLE_STATUSES.map(stat => (
                <option key={stat} value={stat}>{stat}</option>
              ))}
            </select>
          </div>

          {/* Nationality */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">สัญชาติ</label>
            <select
              value={selectedNationality}
              onChange={(e) => setSelectedNationality(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all"
            >
              <option value="All">ทุกสัญชาติ</option>
              {AVAILABLE_NATIONALITIES.map(nat => (
                <option key={nat} value={nat}>{nat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Bento Grid Analytics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="stats-bento-grid">
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-2xs hover:shadow-xs transition-shadow flex items-center gap-4 print-card">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-medium text-text-sub block">นักศึกษาทั้งหมด</span>
            <span className="text-xl md:text-2xl font-bold text-primary block" id="stat-total">{totalCount.toLocaleString()} คน</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-2xs hover:shadow-xs transition-shadow flex items-center gap-4 print-card">
          <div className="w-12 h-12 rounded-lg bg-success/10 flex items-center justify-center text-success shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-medium text-text-sub block">สถานภาพปกติ</span>
            <span className="text-xl md:text-2xl font-bold text-slate-800 block" id="stat-active">{activeCount.toLocaleString()} คน</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-2xs hover:shadow-xs transition-shadow flex items-center gap-4 print-card">
          <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center text-secondary shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-medium text-text-sub block">สำเร็จการศึกษา</span>
            <span className="text-xl md:text-2xl font-bold text-slate-800 block" id="stat-graduated">{graduatedCount.toLocaleString()} คน</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-2xs hover:shadow-xs transition-shadow flex items-center gap-4 print-card">
          <div className="w-12 h-12 rounded-lg bg-warning/10 flex items-center justify-center text-warning shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-medium text-text-sub block">ลาพัก / อื่นๆ</span>
            <span className="text-xl md:text-2xl font-bold text-slate-800 block" id="stat-others">{leaveOrOtherCount.toLocaleString()} คน</span>
          </div>
        </div>
      </div>

      {/* Main Comparison Analytics Graph Card (Semester vs Semester count comparison) */}
      <div className="bg-white p-5 md:p-6 rounded-xl border border-gray-100 shadow-xs print-card" id="semester-chart-container">
        <h3 className="text-base font-bold text-primary flex items-center gap-2 border-b border-slate-50 pb-3 mb-4">
          <BookOpen className="w-4 h-4 text-secondary" />
          <span>กราฟวิเคราะห์เปรียบเทียบภาคการศึกษา (Semester Analytics)</span>
        </h3>
        
        {totalCount === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-text-sub">
            <AlertCircle className="w-10 h-10 text-warning/70 mb-2" />
            <p className="text-sm font-medium">ไม่พบข้อมูลนักศึกษาที่ตรงตามเงื่อนไขตัวกรอง</p>
          </div>
        ) : (
          <div className="w-full h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={semesterComparisonData}
                margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="semester" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', fontFamily: 'var(--font-sans)', fontSize: '13px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontFamily: 'var(--font-sans)', fontSize: '12px' }} />
                
                {/* Dynamically draw bars for years included */}
                {selectedYear === 'All' ? (
                  ['ปี 2565', 'ปี 2566', 'ปี 2567'].map((yr, idx) => (
                    <Bar key={yr} dataKey={yr} name={`ปีการศึกษา ${yr.replace('ปี ', '')}`} fill={BU_CHART_COLORS[idx]} radius={[4, 4, 0, 0]} />
                  ))
                ) : (
                  <Bar dataKey={`ปี ${selectedYear}`} name={`ปีการศึกษา ${selectedYear}`} fill="#2563EB" radius={[4, 4, 0, 0]} />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Breakdown distributions (Bento-grid styled row) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Status Distribution Breakdown */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs print-card flex flex-col justify-between" id="status-distribution-card">
          <div>
            <h3 className="text-sm font-bold text-primary flex items-center gap-2 border-b border-slate-50 pb-3 mb-4">
              <FileText className="w-4 h-4 text-secondary" />
              <span>สัดส่วนสถานภาพนักศึกษา</span>
            </h3>
            {statusChartData.length === 0 ? (
              <p className="text-xs text-text-sub text-center py-8">ไม่มีข้อมูล</p>
            ) : (
              <div className="h-[200px] w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {statusChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={BU_CHART_COLORS[index % BU_CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
          
          <div className="space-y-1.5 mt-2">
            {statusChartData.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: BU_CHART_COLORS[index % BU_CHART_COLORS.length] }}></span>
                  <span>{item.name}</span>
                </div>
                <span className="font-semibold text-slate-800">{item.value} คน ({((item.value / totalCount) * 100).toFixed(1)}%)</span>
              </div>
            ))}
          </div>
        </div>

        {/* Faculty Breakdown Distribution */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs print-card flex flex-col justify-between col-span-1 md:col-span-2" id="faculty-distribution-card">
          <div>
            <h3 className="text-sm font-bold text-primary flex items-center gap-2 border-b border-slate-50 pb-3 mb-4">
              <Users className="w-4 h-4 text-secondary" />
              <span>จำนวนนักศึกษาจำแนกรายคณะวิชา</span>
            </h3>
            
            {facultyChartData.length === 0 ? (
              <p className="text-xs text-text-sub text-center py-8">ไม่มีข้อมูล</p>
            ) : (
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={facultyChartData.slice(0, 5)}
                    margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      stroke="#64748b" 
                      fontSize={11} 
                      width={120}
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(value) => value.length > 15 ? `${value.slice(0, 15)}...` : value}
                    />
                    <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                    <Bar dataKey="value" name="จำนวนนักศึกษา" fill="#1E3A5F" radius={[0, 4, 4, 0]} barSize={16} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 mt-4 border-t border-slate-50 pt-3">
            {facultyChartData.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <span className="text-slate-600 truncate max-w-[150px] sm:max-w-[180px]" title={item.name}>{item.name}</span>
                <span className="font-semibold text-slate-800 shrink-0">{item.value} คน</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Aggregate Report Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-xs print-card overflow-hidden" id="report-table-section">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-primary flex items-center gap-2">
              <FileText className="w-4 h-4 text-secondary" />
              <span>สรุปรายงานจำนวนนักศึกษาแยกคณะและสาขาวิชา</span>
            </h3>
            <p className="text-xs text-text-sub mt-0.5">จำแนกโครงสร้างนักศึกษาปัจจุบันตามการเลือกตัวกรองด้านบน</p>
          </div>
          <div className="text-xs text-slate-500 font-mono no-print">
            ข้อมูลที่แสดง: {totalCount} รายการ
          </div>
        </div>

        {totalCount === 0 ? (
          <div className="py-12 text-center text-text-sub">
            <p className="text-sm font-medium">ไม่พบข้อมูลสําหรับแสดงรายงานสรุปผล</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="aggregate-analytics-table">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100 text-slate-700 text-xs font-semibold">
                  <th className="py-3 px-4">คณะวิชา</th>
                  <th className="py-3 px-4">หลักสูตร / สาขาวิชา</th>
                  <th className="py-3 px-4 text-center">สัญชาติไทย</th>
                  <th className="py-3 px-4 text-center">ต่างชาติ</th>
                  <th className="py-3 px-4 text-center">สถานะปกติ</th>
                  <th className="py-3 px-4 text-center">สำเร็จการศึกษา</th>
                  <th className="py-3 px-4 text-center font-bold text-primary">ยอดรวม</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {Object.entries(
                  filteredStudents.reduce((acc: { [key: string]: Student[] }, curr) => {
                    const key = `${curr.faculty}|${curr.program}`;
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(curr);
                    return acc;
                  }, {})
                ).map(([key, groupStudents]: [string, Student[]]) => {
                  const [fac, prog] = key.split('|');
                  const thaiCount = groupStudents.filter(s => s.nationality === 'ไทย').length;
                  const foreignCount = groupStudents.filter(s => s.nationality !== 'ไทย').length;
                  const actCount = groupStudents.filter(s => s.status === 'ปกติ').length;
                  const gradCount = groupStudents.filter(s => s.status === 'สำเร็จการศึกษา').length;
                  const total = groupStudents.length;

                  return (
                    <tr key={key} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-2.5 px-4 font-medium text-slate-800">{fac}</td>
                      <td className="py-2.5 px-4 text-slate-600">{prog}</td>
                      <td className="py-2.5 px-4 text-center text-slate-600">{thaiCount}</td>
                      <td className="py-2.5 px-4 text-center text-slate-600">{foreignCount}</td>
                      <td className="py-2.5 px-4 text-center text-success font-medium">{actCount}</td>
                      <td className="py-2.5 px-4 text-center text-secondary font-medium">{gradCount}</td>
                      <td className="py-2.5 px-4 text-center font-bold text-primary bg-primary/5">{total}</td>
                    </tr>
                  );
                })}
                {/* Total row */}
                <tr className="bg-slate-100/50 font-bold text-slate-800 text-xs border-t border-slate-200">
                  <td className="py-3 px-4" colSpan={2}>รวมทั้งสิ้น ({visibleFaculties.length} คณะ)</td>
                  <td className="py-3 px-4 text-center">{filteredStudents.filter(s => s.nationality === 'ไทย').length}</td>
                  <td className="py-3 px-4 text-center">{filteredStudents.filter(s => s.nationality !== 'ไทย').length}</td>
                  <td className="py-3 px-4 text-center text-success">{filteredStudents.filter(s => s.status === 'ปกติ').length}</td>
                  <td className="py-3 px-4 text-center text-secondary">{filteredStudents.filter(s => s.status === 'สำเร็จการศึกษา').length}</td>
                  <td className="py-3 px-4 text-center font-bold text-primary bg-primary/10">{totalCount}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Guide Card (HIDDEN IN PRINT) */}
      <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-start gap-3 no-print" id="how-to-print-guide">
        <HelpCircle className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
        <div className="text-xs text-text-sub">
          <p className="font-semibold text-slate-800">💡 เคล็ดลับการส่งออกรายงาน PDF / การสั่งพิมพ์:</p>
          <p className="mt-1">
            เมื่อกดปุ่ม <span className="font-medium text-slate-700">“พิมพ์รายงาน / PDF”</span> เบราว์เซอร์จะเปิดหน้าต่างพิมพ์ขึ้นมา ให้ตั้งค่าปลายทางเป็น <span className="font-medium text-slate-700">“บันทึกเป็น PDF” (Save as PDF)</span> และตั้งค่าหน้ากระดาษเป็น <span className="font-medium text-slate-700">แนวนอน (Landscape)</span> รวมถึงติ๊กเลือก <span className="font-medium text-slate-700">“แสดงภาพพื้นหลัง” (Background Graphics)</span> เพื่อให้สีสันและโครงสร้างตารางแสดงผลอย่างสวยงามไร้รอยขาด
          </p>
        </div>
      </div>
    </div>
  );
}
