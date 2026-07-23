import React, { useState, useMemo } from 'react';
import { 
  Plus, Edit, Trash2, Upload, Download, Search, RefreshCw, 
  X, Check, AlertCircle, FileSpreadsheet, ChevronLeft, ChevronRight, HelpCircle
} from 'lucide-react';
import { Student } from '../types';
import { parseStudentsCSV, exportStudentsToCSV } from '../utils/csv';
import { 
  AVAILABLE_FACULTIES, AVAILABLE_PROGRAMS_BY_FACULTY, AVAILABLE_LEVELS, 
  AVAILABLE_STATUSES, AVAILABLE_NATIONALITIES, AVAILABLE_SEMESTERS, AVAILABLE_YEARS 
} from '../mockData';

interface StudentManagerProps {
  students: Student[];
  onAddStudent: (student: Student) => Promise<void>;
  onUpdateStudent: (student: Student) => Promise<void>;
  onDeleteStudent: (id: string) => Promise<void>;
  onBulkAddStudents: (students: Student[]) => Promise<void>;
}

export default function StudentManager({
  students, onAddStudent, onUpdateStudent, onDeleteStudent, onBulkAddStudents
}: StudentManagerProps) {
  // State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFacultyFilter, setSelectedFacultyFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Add/Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  
  // Form fields
  const [studentId, setStudentId] = useState('');
  const [year, setYear] = useState('2567');
  const [semester, setSemester] = useState('1');
  const [level, setLevel] = useState('ปริญญาตรี');
  const [faculty, setFaculty] = useState('คณะเทคโนโลยีสารสนเทศและนวัตกรรม');
  const [program, setProgram] = useState('วิทยาการคอมพิวเตอร์');
  const [status, setStatus] = useState('ปกติ');
  const [nationality, setNationality] = useState('ไทย');

  // CSV Drag and drop / upload state
  const [csvError, setCsvError] = useState<string | null>(null);
  const [csvSuccessMessage, setCsvSuccessMessage] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  // Filter programs based on selected faculty in the Form
  const formPrograms = useMemo(() => {
    return AVAILABLE_PROGRAMS_BY_FACULTY[faculty] || [];
  }, [faculty]);

  // Sync program selection when faculty changes in the Form
  React.useEffect(() => {
    if (formPrograms.length > 0 && !formPrograms.includes(program)) {
      setProgram(formPrograms[0]);
    }
  }, [faculty, formPrograms, program]);

  // Search and Filter students
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchSearch = 
        s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.program.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.faculty.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchFaculty = selectedFacultyFilter === 'All' || s.faculty === selectedFacultyFilter;
      
      return matchSearch && matchFaculty;
    });
  }, [students, searchTerm, selectedFacultyFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredStudents.slice(start, start + itemsPerPage);
  }, [filteredStudents, currentPage]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Open modal for adding
  const handleOpenAddModal = () => {
    setEditingStudent(null);
    setStudentId(`S${Math.floor(1000 + Math.random() * 9000)}`);
    setYear('2567');
    setSemester('1');
    setLevel('ปริญญาตรี');
    setFaculty('คณะเทคโนโลยีสารสนเทศและนวัตกรรม');
    setProgram('วิทยาการคอมพิวเตอร์');
    setStatus('ปกติ');
    setNationality('ไทย');
    setIsModalOpen(true);
  };

  // Open modal for editing
  const handleOpenEditModal = (student: Student) => {
    setEditingStudent(student);
    setStudentId(student.id);
    setYear(student.academicYear);
    setSemester(student.semester);
    setLevel(student.educationLevel);
    setFaculty(student.faculty);
    setProgram(student.program);
    setStatus(student.status);
    setNationality(student.nationality);
    setIsModalOpen(true);
  };

  // Save student (Manual input)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim()) {
      setSubmitError('กรุณากรอกรหัสนักศึกษา/รหัสสตรีม');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const newStudent: Student = {
        id: studentId.trim(),
        academicYear: year,
        semester,
        educationLevel: level,
        faculty,
        program,
        status,
        nationality
      };

      if (editingStudent) {
        await onUpdateStudent(newStudent);
      } else {
        // If adding, make sure we don't overwrite without warning unless they want to
        if (students.some(s => s.id === newStudent.id)) {
          throw new Error('รหัสนักศึกษานี้มีอยู่ในระบบแล้ว');
        }
        await onAddStudent(newStudent);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setSubmitError(err?.message || 'ไม่สามารถบันทึกข้อมูลได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle CSV file select/drop
  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processCSVFile(file);
  };

  const processCSVFile = (file: File) => {
    setCsvError(null);
    setCsvSuccessMessage(null);
    setIsImporting(true);

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setCsvError('กรุณาเลือกไฟล์รูปแบบ .csv เท่านั้น');
      setIsImporting(false);
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) throw new Error('ไฟล์ว่างเปล่าหรือไม่สามารถอ่านได้');

        const parsed = parseStudentsCSV(text);
        if (parsed.length === 0) {
          throw new Error('ไม่พบข้อมูลนักศึกษาที่สามารถถอดรหัสได้ในไฟล์ CSV');
        }

        const validStudents: Student[] = parsed.map((p, idx) => ({
          id: p.id || `CSV${Math.floor(1000 + Math.random() * 9000)}_${idx}`,
          academicYear: p.academicYear || '2567',
          semester: p.semester || '1',
          educationLevel: p.educationLevel || 'ปริญญาตรี',
          faculty: p.faculty || 'คณะเทคโนโลยีสารสนเทศและนวัตกรรม',
          program: p.program || 'วิทยาการคอมพิวเตอร์',
          status: p.status || 'ปกติ',
          nationality: p.nationality || 'ไทย'
        }));

        await onBulkAddStudents(validStudents);
        setCsvSuccessMessage(`นำเข้าข้อมูลนักศึกษาเรียบร้อยแล้ว จำนวน ${validStudents.length} คน`);
        setCurrentPage(1);
      } catch (err: any) {
        setCsvError(err?.message || 'เกิดข้อผิดพลาดในการนำเข้าไฟล์ CSV');
      } finally {
        setIsImporting(false);
      }
    };
    reader.readAsText(file, 'UTF-8');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-gray-100 shadow-xs">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-primary flex items-center gap-2">
            <span>ฐานข้อมูลนักศึกษา (Student Registry)</span>
            <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-semibold font-mono">
              ทั้งหมด {students.length} รายการ
            </span>
          </h2>
          <p className="text-sm text-text-sub mt-1">
            แผงบริหารจัดการเพื่อเพิ่ม ลบ แก้ไข และอัปเดตข้อมูลนักศึกษารายคน หรืออัปโหลดเป็นไฟล์ CSV เพื่อความสะดวก
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/95 text-white font-medium text-sm py-2.5 px-4 rounded-lg shadow-sm transition-colors cursor-pointer"
          id="btn-add-student-modal"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มข้อมูลนักศึกษา</span>
        </button>
      </div>

      {/* CSV Import / Template Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* CSV Import Area */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs lg:col-span-2">
          <h3 className="text-sm font-bold text-primary flex items-center gap-2 mb-3">
            <Upload className="w-4 h-4 text-secondary" />
            <span>อัปโหลดรายชื่อด้วยไฟล์ CSV (Bulk Upload)</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            {/* Drag and Drop Zone */}
            <div className="border-2 border-dashed border-slate-200 hover:border-secondary rounded-xl p-6 text-center transition-colors relative bg-slate-50/25">
              <input
                type="file"
                accept=".csv"
                onChange={handleCSVUpload}
                disabled={isImporting}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                id="student-csv-input"
              />
              <FileSpreadsheet className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-700">คลิกเพื่ออัปโหลด หรือลากไฟล์มาวางที่นี่</p>
              <p className="text-[10px] text-text-sub mt-1">ไฟล์ฟอร์แมต .CSV เข้ารหัสแบบ UTF-8</p>
            </div>

            {/* Response Alerts */}
            <div className="space-y-3">
              {isImporting && (
                <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg flex items-center gap-2.5 text-xs text-blue-700 animate-pulse">
                  <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                  <span>กำลังอัปโหลดและประมวลผลข้อมูลในระบบ...</span>
                </div>
              )}

              {csvError && (
                <div className="bg-danger/5 border border-danger/20 p-3 rounded-lg flex items-start gap-2 text-xs text-danger">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block">อัปโหลดล้มเหลว</span>
                    <span>{csvError}</span>
                  </div>
                </div>
              )}

              {csvSuccessMessage && (
                <div className="bg-success/5 border border-success/20 p-3 rounded-lg flex items-start gap-2 text-xs text-success">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block">สำเร็จแล้ว!</span>
                    <span>{csvSuccessMessage}</span>
                  </div>
                </div>
              )}

              {!isImporting && !csvError && !csvSuccessMessage && (
                <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg leading-relaxed">
                  <span className="font-semibold text-slate-700 block mb-1">คำแนะนำการอัปโหลด:</span>
                  ระบบรองรับข้อมูลภาษาไทยอย่างสมบูรณ์ ข้อมูลที่คอลัมน์ไม่ครบถ้วนจะถูกแทนที่ด้วยค่าตั้งต้นโดยอัตโนมัติ เพื่อป้องกันระบบเสียหาย
                </div>
              )}
            </div>
          </div>
        </div>

        {/* CSV Format Download and Guide Card */}
        <div className="bg-slate-50 border border-slate-100 p-5 rounded-xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-primary flex items-center gap-1.5 mb-2">
              <HelpCircle className="w-4 h-4 text-secondary" />
              <span>โครงสร้างรูปแบบไฟล์ CSV</span>
            </h3>
            <p className="text-xs text-text-sub leading-relaxed">
              ไฟล์ CSV ที่ใช้อัปโหลดจำเป็นต้องมีหัวคอลัมน์สะกดตรงตามที่กำหนด ดังนี้:
            </p>
            <div className="bg-white/80 p-3 border border-slate-200 rounded-lg font-mono text-[10px] text-slate-600 mt-2 space-y-1 overflow-x-auto">
              <div>รหัสสตรีม/ID,ปีการศึกษา,ภาคการศึกษา,ระดับการศึกษา,คณะวิชา,หลักสูตร/สาขาวิชา,สถานภาพ,สัญชาติ</div>
              <div className="text-slate-400">S2001,2567,1,ปริญญาตรี,คณะเทคโนโลยีสารสนเทศและนวัตกรรม,วิทยาการคอมพิวเตอร์,ปกติ,ไทย</div>
            </div>
          </div>

          <button
            onClick={() => exportStudentsToCSV([])}
            className="w-full mt-4 flex items-center justify-center gap-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold text-xs py-2 px-3 rounded-lg transition-all shadow-2xs cursor-pointer"
            id="btn-download-student-csv-template"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>ดาวน์โหลดเทมเพลต CSV</span>
          </button>
        </div>

      </div>

      {/* Academic Year Management Card (ลบข้อมูลรายปีการศึกษา) */}
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs">
        <h3 className="text-sm font-bold text-primary flex items-center gap-2 mb-2">
          <Trash2 className="w-4 h-4 text-danger" />
          <span>จัดการข้อมูลแยกตามปีการศึกษา (Academic Year Data Purge)</span>
        </h3>
        <p className="text-xs text-text-sub mb-4">
          คุณสามารถเลือกลบข้อมูลนักศึกษาทั้งหมดของแต่ละปีการศึกษาเพื่อล้างข้อมูลประวัติและเตรียมพร้อมสำหรับภาคการศึกษาใหม่ได้ทันที
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(
            students.reduce((acc, s) => {
              acc[s.academicYear] = (acc[s.academicYear] || 0) + 1;
              return acc;
            }, {} as Record<string, number>)
          ).sort((a, b) => b[0].localeCompare(a[0])).map(([yr, count]) => (
            <div key={yr} className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-sm font-bold text-slate-800 block">ปีการศึกษา {yr}</span>
                <span className="text-xs text-slate-500 font-medium">มีข้อมูลนักศึกษา {count} รายการ</span>
              </div>
              <button
                onClick={async (e) => {
                  e.preventDefault();
                  if (confirm(`⚠️ คำเตือนสำคัญ! คุณแน่ใจหรือไม่ที่จะลบข้อมูลนักศึกษาทั้งหมดจำนวน ${count} รายการ ของปีการศึกษา ${yr}?\n\nการลบนี้จะมีผลถาวรในทุกส่วนของฐานข้อมูลและเครื่องคอมพิวเตอร์ของคุณ!`)) {
                    // Filter students of this year
                    const studentsToDelete = students.filter(s => s.academicYear === yr);
                    
                    // Show a progressive visual indicator or run sequentially
                    try {
                      for (const student of studentsToDelete) {
                        await onDeleteStudent(student.id);
                      }
                      alert(`ลบข้อมูลนักศึกษาทั้งหมดของปีการศึกษา ${yr} สำเร็จเรียบร้อยแล้ว`);
                    } catch (err) {
                      console.error("Purging year failed:", err);
                      alert("เกิดข้อผิดพลาดระหว่างการลบข้อมูล กรุณาลองใหม่อีกครั้ง");
                    }
                  }
                }}
                className="flex items-center gap-1 bg-danger/10 hover:bg-danger text-danger hover:text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                title={`ล้างข้อมูลปีการศึกษา ${yr}`}
                id={`btn-purge-year-${yr}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ลบข้อมูลปี {yr}</span>
              </button>
            </div>
          ))}
          {Object.keys(students.reduce((acc, s) => {
            acc[s.academicYear] = (acc[s.academicYear] || 0) + 1;
            return acc;
          }, {} as Record<string, number>)).length === 0 && (
            <div className="col-span-full py-6 text-center text-slate-400 text-xs">
              ไม่มีข้อมูลปีการศึกษาใดๆ ในระบบให้ล้าง
            </div>
          )}
        </div>
      </div>

      {/* Database View / Table Card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-xs overflow-hidden">
        
        {/* Table Search & Controls */}
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหาตามรหัสนักศึกษา/สาขาวิชา..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="pl-9 pr-4 py-2 w-full bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all"
              id="student-search-input"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-semibold text-slate-700">คณะวิชา:</span>
            <select
              value={selectedFacultyFilter}
              onChange={(e) => { setSelectedFacultyFilter(e.target.value); setCurrentPage(1); }}
              className="bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 px-2.5 py-1.5 focus:outline-hidden"
              id="student-faculty-filter-select"
            >
              <option value="All">ทุกคณะวิชา</option>
              {AVAILABLE_FACULTIES.map(fac => (
                <option key={fac} value={fac}>{fac}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Actual Registry Table */}
        <div className="overflow-x-auto">
          {filteredStudents.length === 0 ? (
            <div className="py-12 text-center text-text-sub">
              <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium">ไม่พบข้อมูลนักศึกษาในฐานระบบ</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse" id="students-registry-table">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100 text-slate-700 text-xs font-semibold">
                  <th className="py-3.5 px-5">รหัสนักศึกษา</th>
                  <th className="py-3.5 px-4">ปี / ภาคการศึกษา</th>
                  <th className="py-3.5 px-4">ระดับการศึกษา</th>
                  <th className="py-3.5 px-4">คณะวิชา</th>
                  <th className="py-3.5 px-4">หลักสูตร / สาขาวิชา</th>
                  <th className="py-3.5 px-4 text-center">สัญชาติ</th>
                  <th className="py-3.5 px-4 text-center">สถานภาพ</th>
                  <th className="py-3.5 px-5 text-right no-print">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                {paginatedStudents.map(student => (
                  <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-5 font-bold text-slate-800 font-mono">{student.id}</td>
                    <td className="py-3 px-4">
                      <span>ปี {student.academicYear} </span>
                      <span className="text-text-sub font-medium">(ภาค {student.semester})</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-sm text-[10px] font-medium">
                        {student.educationLevel}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800">{student.faculty}</td>
                    <td className="py-3 px-4 text-slate-600">{student.program}</td>
                    <td className="py-3 px-4 text-center">{student.nationality}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold inline-block ${
                        student.status === 'ปกติ' ? 'bg-success/10 text-success' :
                        student.status === 'สำเร็จการศึกษา' ? 'bg-secondary/10 text-secondary' :
                        student.status === 'ลาพัก' ? 'bg-warning/10 text-warning' :
                        'bg-danger/10 text-danger'
                      }`}>
                        {student.status}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right space-x-1 shrink-0 no-print">
                      <button
                        onClick={() => handleOpenEditModal(student)}
                        className="p-1 text-slate-500 hover:text-secondary hover:bg-slate-100 rounded-sm transition-colors cursor-pointer inline-block"
                        title="แก้ไขข้อมูล"
                        id={`btn-edit-student-${student.id}`}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`คุณแน่ใจหรือไม่ที่จะลบข้อมูลนักศึกษารหัส ${student.id}?`)) {
                            onDeleteStudent(student.id);
                          }
                        }}
                        className="p-1 text-slate-500 hover:text-danger hover:bg-danger/5 rounded-sm transition-colors cursor-pointer inline-block"
                        title="ลบข้อมูล"
                        id={`btn-delete-student-${student.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between no-print" id="student-table-pagination">
            <span className="text-xs text-text-sub">
              แสดงหน้า {currentPage} จาก {totalPages} (ทั้งหมด {filteredStudents.length} รายการที่ตรงเงื่อนไข)
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                id="btn-prev-page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs px-3 font-semibold text-slate-700">{currentPage}</span>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                id="btn-next-page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Manual Add / Edit Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="student-form-modal">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl border border-slate-100 overflow-hidden">
            {/* Header */}
            <div className="bg-primary text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">
                  {editingStudent ? `แก้ไขข้อมูลนักศึกษา: ${editingStudent.id}` : 'เพิ่มข้อมูลนักศึกษาใหม่'}
                </h3>
                <p className="text-xs text-white/80 mt-0.5">กรุณากรอกข้อมูลจำแนกของนักศึกษาให้ครบถ้วนเพื่อความสมบูรณ์</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                id="btn-close-student-modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {submitError && (
                <div className="bg-danger/5 border border-danger/20 p-3 rounded-lg flex items-start gap-2 text-xs text-danger">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {/* ID */}
                <div className="flex flex-col gap-1 col-span-2">
                  <label className="text-xs font-semibold text-slate-700">รหัสนักศึกษา / รหัสสตรีม</label>
                  <input
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    disabled={!!editingStudent}
                    placeholder="เช่น S1001"
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all disabled:opacity-60"
                    required
                    id="student-id-field"
                  />
                </div>

                {/* Academic Year */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-700">ปีการศึกษา</label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all"
                  >
                    {AVAILABLE_YEARS.map(yr => (
                      <option key={yr} value={yr}>ปีการศึกษา {yr}</option>
                    ))}
                  </select>
                </div>

                {/* Semester */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-700">ภาคการศึกษา</label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all"
                  >
                    {AVAILABLE_SEMESTERS.map(sem => (
                      <option key={sem} value={sem}>ภาคการศึกษา {sem}</option>
                    ))}
                  </select>
                </div>

                {/* Education Level */}
                <div className="flex flex-col gap-1 col-span-2">
                  <label className="text-xs font-semibold text-slate-700">ระดับการศึกษา</label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all"
                  >
                    {AVAILABLE_LEVELS.map(lvl => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>

                {/* Faculty */}
                <div className="flex flex-col gap-1 col-span-2">
                  <label className="text-xs font-semibold text-slate-700">คณะวิชา</label>
                  <select
                    value={faculty}
                    onChange={(e) => setFaculty(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all"
                  >
                    {AVAILABLE_FACULTIES.map(fac => (
                      <option key={fac} value={fac}>{fac}</option>
                    ))}
                  </select>
                </div>

                {/* Program */}
                <div className="flex flex-col gap-1 col-span-2">
                  <label className="text-xs font-semibold text-slate-700">หลักสูตร / สาขาวิชา</label>
                  <select
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all"
                  >
                    {formPrograms.map(prog => (
                      <option key={prog} value={prog}>{prog}</option>
                    ))}
                  </select>
                </div>

                {/* Nationality */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-700">สัญชาติ</label>
                  <select
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all"
                  >
                    {AVAILABLE_NATIONALITIES.map(nat => (
                      <option key={nat} value={nat}>{nat}</option>
                    ))}
                  </select>
                </div>

                {/* Status */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-700">สถานภาพนักศึกษา</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden transition-all"
                  >
                    {AVAILABLE_STATUSES.map(stat => (
                      <option key={stat} value={stat}>{stat}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 font-semibold text-xs py-2 px-4 rounded-lg transition-all cursor-pointer"
                  id="btn-cancel-student-submit"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-primary hover:bg-primary/95 text-white font-semibold text-xs py-2 px-4 rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  id="btn-confirm-student-submit"
                >
                  {isSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingStudent ? 'บันทึกการแก้ไข' : 'บันทึกข้อมูลใหม่'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
