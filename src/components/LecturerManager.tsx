import React, { useState, useMemo } from 'react';
import { 
  Plus, Edit, Trash2, Upload, Download, Search, RefreshCw, 
  X, Check, AlertCircle, FileSpreadsheet, Key, Phone, Mail, Award, ShieldAlert
} from 'lucide-react';
import { Lecturer } from '../types';
import { parseLecturersCSV, exportLecturersToCSV } from '../utils/csv';
import { AVAILABLE_FACULTIES } from '../mockData';

interface LecturerManagerProps {
  lecturers: Lecturer[];
  onAddLecturer: (lecturer: Lecturer) => Promise<void>;
  onUpdateLecturer: (lecturer: Lecturer) => Promise<void>;
  onDeleteLecturer: (id: string) => Promise<void>;
  onBulkAddLecturers: (lecturers: Lecturer[]) => Promise<void>;
}

export default function LecturerManager({
  lecturers, onAddLecturer, onUpdateLecturer, onDeleteLecturer, onBulkAddLecturers
}: LecturerManagerProps) {
  // State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFacultyFilter, setSelectedFacultyFilter] = useState('All');

  // Add/Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLecturer, setEditingLecturer] = useState<Lecturer | null>(null);

  // Form states
  const [employeeId, setEmployeeId] = useState('');
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [department, setDepartment] = useState('คณะเทคโนโลยีสารสนเทศและนวัตกรรม');
  const [email, setEmail] = useState('');
  const [internalPhone, setInternalPhone] = useState('');
  const [allowedFaculties, setAllowedFaculties] = useState<string[]>([]);

  // CSV State
  const [csvError, setCsvError] = useState<string | null>(null);
  const [csvSuccessMessage, setCsvSuccessMessage] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  // Filtered lecturer list
  const filteredLecturers = useMemo(() => {
    return lecturers.filter(l => {
      const matchSearch = 
        l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchFaculty = selectedFacultyFilter === 'All' || 
        l.department === selectedFacultyFilter || 
        l.allowedFaculties.includes(selectedFacultyFilter);

      return matchSearch && matchFaculty;
    });
  }, [lecturers, searchTerm, selectedFacultyFilter]);

  // Open modal for adding
  const handleOpenAddModal = () => {
    setEditingLecturer(null);
    setEmployeeId(`105${Math.floor(100 + Math.random() * 900)}`);
    setName('');
    setPosition('อาจารย์ประจำสาขาวิชา');
    setDepartment('คณะเทคโนโลยีสารสนเทศและนวัตกรรม');
    setEmail('');
    setInternalPhone('');
    setAllowedFaculties(['คณะเทคโนโลยีสารสนเทศและนวัตกรรม']); // Default allows their department
    setIsModalOpen(true);
  };

  // Open modal for editing
  const handleOpenEditModal = (lecturer: Lecturer) => {
    setEditingLecturer(lecturer);
    setEmployeeId(lecturer.employeeId);
    setName(lecturer.name);
    setPosition(lecturer.position);
    setDepartment(lecturer.department);
    setEmail(lecturer.email);
    setInternalPhone(lecturer.internalPhone);
    setAllowedFaculties(lecturer.allowedFaculties);
    setIsModalOpen(true);
  };

  // Submit manual form
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId.trim() || !name.trim() || !email.trim()) {
      setSubmitError('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน (รหัสบุคลากร, ชื่อ-นามสกุล, อีเมล)');
      return;
    }

    if (!email.trim().endsWith('@bu.ac.th')) {
      setSubmitError('อีเมลของอาจารย์ต้องใช้โดเมนมหาวิทยาลัย @bu.ac.th เท่านั้น');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const targetId = editingLecturer ? editingLecturer.id : email.replace(/[@.]/g, '_');
      
      const newLecturer: Lecturer = {
        id: targetId,
        employeeId: employeeId.trim(),
        name: name.trim(),
        position: position.trim(),
        department,
        email: email.trim(),
        internalPhone: internalPhone.trim(),
        allowedFaculties
      };

      if (editingLecturer) {
        await onUpdateLecturer(newLecturer);
      } else {
        if (lecturers.some(l => l.email === newLecturer.email)) {
          throw new Error('อีเมลนี้ถูกบันทึกเป็นรายชื่ออาจารย์ในระบบแล้ว');
        }
        await onAddLecturer(newLecturer);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setSubmitError(err?.message || 'ไม่สามารถบันทึกข้อมูลได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Faculty Checkbox Selection
  const handleToggleFacultyAccess = (fac: string) => {
    if (allowedFaculties.includes(fac)) {
      setAllowedFaculties(allowedFaculties.filter(f => f !== fac));
    } else {
      setAllowedFaculties([...allowedFaculties, fac]);
    }
  };

  // Handle CSV Upload for Lecturers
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

        const parsed = parseLecturersCSV(text);
        if (parsed.length === 0) {
          throw new Error('ไม่พบข้อมูลอาจารย์ที่สมบูรณ์ในไฟล์ CSV');
        }

        const validLecturers: Lecturer[] = parsed.map((p, idx) => ({
          id: p.id || `CSV_LECT_${Math.floor(1000 + Math.random() * 9000)}_${idx}`,
          employeeId: p.employeeId || `105${Math.floor(100 + Math.random() * 900)}`,
          name: p.name || 'อาจารย์ใหม่',
          position: p.position || 'อาจารย์ประจำคณะ',
          department: p.department || 'คณะเทคโนโลยีสารสนเทศและนวัตกรรม',
          email: p.email || `new.l_${idx}@bu.ac.th`,
          internalPhone: p.internalPhone || '-',
          allowedFaculties: p.allowedFaculties && p.allowedFaculties.length > 0 ? p.allowedFaculties : [p.department || 'คณะเทคโนโลยีสารสนเทศและนวัตกรรม']
        }));

        // Enforce @bu.ac.th on emails
        const invalidEmails = validLecturers.filter(l => !l.email.endsWith('@bu.ac.th'));
        if (invalidEmails.length > 0) {
          throw new Error(`พบรายชื่ออาจารย์ที่มีเมลไม่ถูกต้องตามโดเมน เช่น ${invalidEmails[0].email} (ต้องเป็น @bu.ac.th เท่านั้น)`);
        }

        await onBulkAddLecturers(validLecturers);
        setCsvSuccessMessage(`นำเข้าข้อมูลรายชื่ออาจารย์สำเร็จ จำนวน ${validLecturers.length} คน`);
      } catch (err: any) {
        setCsvError(err?.message || 'เกิดข้อผิดพลาดในการประมวลผลไฟล์ CSV');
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
            <span>ฐานข้อมูลรายชื่ออาจารย์ (Lecturer Registry)</span>
            <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-semibold font-mono">
              ทั้งหมด {lecturers.length} ท่าน
            </span>
          </h2>
          <p className="text-sm text-text-sub mt-1">
            หน้าบริหารจัดการข้อมูลวิชาการของอาจารย์ รวมถึงการกำหนดสิทธิ์ในการเข้าถึงข้อมูลสถิติตามรายคณะวิชา
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/95 text-white font-medium text-sm py-2.5 px-4 rounded-lg shadow-sm transition-colors cursor-pointer"
          id="btn-add-lecturer-modal"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มข้อมูลอาจารย์</span>
        </button>
      </div>

      {/* CSV Import / Tooling Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* CSV Upload */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs lg:col-span-2">
          <h3 className="text-sm font-bold text-primary flex items-center gap-2 mb-3">
            <Upload className="w-4 h-4 text-secondary" />
            <span>อัปโหลดฐานรายชื่ออาจารย์ด้วยไฟล์ CSV</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            {/* Box area */}
            <div className="border-2 border-dashed border-slate-200 hover:border-secondary rounded-xl p-6 text-center transition-colors relative bg-slate-50/25">
              <input
                type="file"
                accept=".csv"
                onChange={handleCSVUpload}
                disabled={isImporting}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                id="lecturer-csv-input"
              />
              <FileSpreadsheet className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-700">คลิกอัปโหลด หรือวางไฟล์ .CSV ที่นี่</p>
              <p className="text-[10px] text-text-sub mt-1">อีเมลอาจารย์ทั้งหมดต้องเป็น @bu.ac.th</p>
            </div>

            {/* Results */}
            <div className="space-y-3">
              {isImporting && (
                <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg flex items-center gap-2.5 text-xs text-blue-700 animate-pulse">
                  <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                  <span>กำลังดำเนินการเพิ่มรายชื่อเข้าระบบความปลอดภัย...</span>
                </div>
              )}

              {csvError && (
                <div className="bg-danger/5 border border-danger/20 p-3 rounded-lg flex items-start gap-2 text-xs text-danger">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block">ล้มเหลว</span>
                    <span>{csvError}</span>
                  </div>
                </div>
              )}

              {csvSuccessMessage && (
                <div className="bg-success/5 border border-success/20 p-3 rounded-lg flex items-start gap-2 text-xs text-success">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block">สำเร็จการอัปเดต!</span>
                    <span>{csvSuccessMessage}</span>
                  </div>
                </div>
              )}

              {!isImporting && !csvError && !csvSuccessMessage && (
                <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg leading-relaxed">
                  <span className="font-semibold text-slate-700 block mb-1">การกําหนดสิทธิ์ใน CSV:</span>
                  ในคอมพาร์ตเมนต์ คณะวิชาที่รับผิดชอบ สามารถระบุได้หลายคณะโดยคั่นด้วยเครื่องหมาย <code className="bg-slate-200 px-1 py-0.5 rounded-sm">|</code> เช่น <code className="bg-slate-200 px-1 py-0.5 rounded-sm">คณะนิเทศศาสตร์|คณะบัญชี</code> เพื่อกำหนดสิทธิ์เข้าดูหลายคณะ
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Template info card */}
        <div className="bg-slate-50 border border-slate-100 p-5 rounded-xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-primary flex items-center gap-1.5 mb-2">
              <Phone className="w-4 h-4 text-secondary" />
              <span>โครงสร้างเทมเพลตสำหรับอาจารย์</span>
            </h3>
            <p className="text-xs text-text-sub leading-relaxed">
              สเปกและลำดับคอลัมน์ของตารางข้อมูลบุคลากรอาจารย์:
            </p>
            <div className="bg-white/80 p-3 border border-slate-200 rounded-lg font-mono text-[10px] text-slate-600 mt-2 space-y-1 overflow-x-auto">
              <div>รหัสบุคลากร,ชื่อ-นามสกุล,ตำแหน่งบุคลากร,หน่วยงานที่สังกัด,อีเมล,เบอร์ภายใน,สิทธิ์เข้าดูคณะวิชา</div>
              <div className="text-slate-400">105021,ดร.สมชาย ใจดี,อาจารย์,คณะเทคโนโลยีสารสนเทศและนวัตกรรม,somchai.j@bu.ac.th,1234,คณะวิศวกรรมศาสตร์</div>
            </div>
          </div>

          <button
            onClick={() => exportLecturersToCSV([])}
            className="w-full mt-4 flex items-center justify-center gap-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold text-xs py-2 px-3 rounded-lg transition-all shadow-2xs cursor-pointer"
            id="btn-download-lecturer-csv-template"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>ดาวน์โหลดเทมเพลต CSV บุคลากร</span>
          </button>
        </div>

      </div>

      {/* List Table Card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-xs overflow-hidden">
        
        {/* Searches */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหาอาจารย์ตามชื่อ/รหัส/อีเมล..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 w-full bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all"
              id="lecturer-search-input"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">กรองคณะ:</span>
            <select
              value={selectedFacultyFilter}
              onChange={(e) => setSelectedFacultyFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 px-2.5 py-1.5 focus:outline-hidden"
              id="lecturer-faculty-filter-select"
            >
              <option value="All">ทุกสังกัด / ทุกสิทธิ์</option>
              {AVAILABLE_FACULTIES.map(fac => (
                <option key={fac} value={fac}>{fac}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          {filteredLecturers.length === 0 ? (
            <div className="py-12 text-center text-text-sub">
              <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium">ไม่พบรายชื่ออาจารย์ในระบบสิทธิ์</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse" id="lecturers-registry-table">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100 text-slate-700 text-xs font-semibold">
                  <th className="py-3.5 px-5">รหัสบุคลากร</th>
                  <th className="py-3.5 px-4">ชื่อ-นามสกุล</th>
                  <th className="py-3.5 px-4">ตำแหน่งวิชาการ</th>
                  <th className="py-3.5 px-4">หน่วยงานที่สังกัด</th>
                  <th className="py-3.5 px-4">ช่องทางติดต่อ</th>
                  <th className="py-3.5 px-4">สิทธิ์เข้าดูข้อมูล Dashboard (คณะ)</th>
                  <th className="py-3.5 px-5 text-right no-print">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                {filteredLecturers.map(lecturer => (
                  <tr key={lecturer.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-5 font-bold text-slate-800 font-mono">{lecturer.employeeId}</td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-800 block">{lecturer.name}</span>
                    </td>
                    <td className="py-3 px-4">{lecturer.position}</td>
                    <td className="py-3 px-4 font-medium text-slate-700">{lecturer.department}</td>
                    <td className="py-3 px-4 space-y-1">
                      <div className="flex items-center gap-1 text-slate-500">
                        <Mail className="w-3 h-3 text-secondary shrink-0" />
                        <span className="font-mono">{lecturer.email}</span>
                      </div>
                      {lecturer.internalPhone && (
                        <div className="flex items-center gap-1 text-slate-500">
                          <Phone className="w-3 h-3 text-secondary shrink-0" />
                          <span>โทรภายใน: {lecturer.internalPhone}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1 max-w-[240px]">
                        {lecturer.allowedFaculties.length === 0 ? (
                          <span className="text-[10px] bg-danger/5 text-danger border border-danger/10 px-2 py-0.5 rounded-full font-medium">
                            ระงับการเข้าดูทั้งหมด
                          </span>
                        ) : lecturer.allowedFaculties.length === AVAILABLE_FACULTIES.length ? (
                          <span className="text-[10px] bg-success/10 text-success px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                            <Award className="w-3 h-3" />
                            ดูได้ทุกคณะวิชา (Full Access)
                          </span>
                        ) : (
                          lecturer.allowedFaculties.map(f => (
                            <span key={f} className="text-[10px] bg-secondary/10 text-secondary px-2 py-0.5 rounded-sm font-medium whitespace-nowrap">
                              {f.replace('คณะ', '')}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-5 text-right space-x-1 shrink-0 no-print">
                      <button
                        onClick={() => handleOpenEditModal(lecturer)}
                        className="p-1 text-slate-500 hover:text-secondary hover:bg-slate-100 rounded-sm transition-colors cursor-pointer inline-block"
                        title="แก้ไขข้อมูลวิชาการและสิทธิ์การเข้าดู"
                        id={`btn-edit-lecturer-${lecturer.id}`}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`คุณแน่ใจหรือไม่ที่จะลบข้อมูลอาจารย์ ${lecturer.name}? การลบนี้จะตัดสิทธิ์การเข้าใช้งานระบบทันที`)) {
                            onDeleteLecturer(lecturer.id);
                          }
                        }}
                        className="p-1 text-slate-500 hover:text-danger hover:bg-danger/5 rounded-sm transition-colors cursor-pointer inline-block"
                        title="ลบข้อมูลอาจารย์"
                        id={`btn-delete-lecturer-${lecturer.id}`}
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
      </div>

      {/* Form / Rights Modal overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="lecturer-form-modal">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl border border-slate-100 overflow-hidden">
            {/* Header */}
            <div className="bg-primary text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">
                  {editingLecturer ? `แก้ไขข้อมูลอาจารย์: ${editingLecturer.name}` : 'เพิ่มอาจารย์และตั้งสิทธิ์การเข้าใช้'}
                </h3>
                <p className="text-xs text-white/80 mt-0.5">ระบุรายละเอียดบุคลากรและตั้งกรอบคณะวิชาที่มีสิทธิ์ดึงรายงาน</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                id="btn-close-lecturer-modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {submitError && (
                <div className="bg-danger/5 border border-danger/20 p-3 rounded-lg flex items-start gap-2 text-xs text-danger">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {/* Employee ID */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-700">รหัสบุคลากร</label>
                  <input
                    type="text"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    placeholder="เช่น 105021"
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden"
                    required
                    id="lecturer-employeeId-field"
                  />
                </div>

                {/* Name */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-700">ชื่อ-นามสกุล (พร้อมคำนำหน้า)</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="เช่น ดร.วลัยลักษณ์ ปลื้มจิต"
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden"
                    required
                    id="lecturer-name-field"
                  />
                </div>

                {/* Academic Position */}
                <div className="flex flex-col gap-1 col-span-2">
                  <label className="text-xs font-semibold text-slate-700">ตำแหน่งงาน / ตำแหน่งทางวิชาการ</label>
                  <input
                    type="text"
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    placeholder="เช่น อาจารย์ประจำภาควิชา, คณบดี, ผู้ช่วยศาสตราจารย์"
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden"
                    required
                    id="lecturer-position-field"
                  />
                </div>

                {/* Department */}
                <div className="flex flex-col gap-1 col-span-2">
                  <label className="text-xs font-semibold text-slate-700">หน่วยงานหลักที่สังกัด</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden"
                  >
                    {AVAILABLE_FACULTIES.map(fac => (
                      <option key={fac} value={fac}>{fac}</option>
                    ))}
                  </select>
                </div>

                {/* Contact Email */}
                <div className="flex flex-col gap-1 col-span-2">
                  <label className="text-xs font-semibold text-slate-700">อีเมลทางการ (ต้องเป็น @bu.ac.th)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={!!editingLecturer}
                    placeholder="เช่น walailuk.p@bu.ac.th"
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden disabled:opacity-60"
                    required
                    id="lecturer-email-field"
                  />
                </div>

                {/* Phone */}
                <div className="flex flex-col gap-1 col-span-2">
                  <label className="text-xs font-semibold text-slate-700">เบอร์ติดต่อภายใน (Internal Line)</label>
                  <input
                    type="text"
                    value={internalPhone}
                    onChange={(e) => setInternalPhone(e.target.value)}
                    placeholder="เช่น 7744 หรือ 1234"
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden"
                    id="lecturer-phone-field"
                  />
                </div>
              </div>

              {/* Data Access Controls Section (หน้าจัดการสิทธิ์การเข้าถึงข้อมูลเฉพาะของแต่ละคณะ) */}
              <div className="border-t border-slate-100 pt-4 mt-4">
                <div className="flex items-center gap-1.5 mb-2">
                  <Key className="w-4 h-4 text-warning" />
                  <span className="text-xs font-bold text-slate-800">
                    กำหนดสิทธิ์เข้าถึง Dashboard (Data Authorization)
                  </span>
                </div>
                <p className="text-[11px] text-text-sub mb-3 leading-relaxed">
                  อาจารย์ท่านนี้จะได้รับอนุญาตให้กรองข้อมูลสถิติและเห็นรายงานเฉพาะของคณะวิชาที่เลือกด้านล่างเท่านั้น:
                </p>
                
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-2">
                  {AVAILABLE_FACULTIES.map(fac => (
                    <label key={fac} className="flex items-center gap-2.5 text-xs text-slate-700 font-medium cursor-pointer py-0.5 hover:text-primary">
                      <input
                        type="checkbox"
                        checked={allowedFaculties.includes(fac)}
                        onChange={() => handleToggleFacultyAccess(fac)}
                        className="w-4 h-4 text-secondary border-slate-300 rounded-sm focus:ring-secondary/30"
                      />
                      <span>{fac}</span>
                    </label>
                  ))}
                </div>
                {allowedFaculties.length === 0 && (
                  <div className="mt-2 flex items-center gap-1.5 text-[10px] text-danger font-medium bg-danger/5 p-2 rounded-md">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>โปรดระวัง: การไม่เลือกเลยจะทำให้อาารย์ท่านนี้ไม่สามารถมองเห็นข้อมูลนักศึกษาคณะใด ๆ ได้เลย</span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 font-semibold text-xs py-2 px-4 rounded-lg cursor-pointer"
                  id="btn-cancel-lecturer-submit"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-primary hover:bg-primary/95 text-white font-semibold text-xs py-2 px-4 rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  id="btn-confirm-lecturer-submit"
                >
                  {isSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingLecturer ? 'บันทึกแก้ไขอาจารย์' : 'บันทึกเพิ่มรายชื่อ'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
