import React, { useState, useMemo } from 'react';
import { 
  Plus, Edit, Trash2, Search, RefreshCw, X, Check, AlertCircle, 
  ShieldCheck, Phone, Mail, Award, UserCheck
} from 'lucide-react';
import { AdminUser } from '../types';

interface AdminManagerProps {
  admins: AdminUser[];
  onAddAdmin: (admin: AdminUser) => Promise<void>;
  onUpdateAdmin: (admin: AdminUser) => Promise<void>;
  onDeleteAdmin: (id: string) => Promise<void>;
  currentUserEmail?: string;
}

export default function AdminManager({
  admins, onAddAdmin, onUpdateAdmin, onDeleteAdmin, currentUserEmail
}: AdminManagerProps) {
  // State
  const [searchTerm, setSearchTerm] = useState('');

  // Add/Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null);

  // Form states
  const [employeeId, setEmployeeId] = useState('');
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [department, setDepartment] = useState('สำนักคอมพิวเตอร์');
  const [email, setEmail] = useState('');
  const [internalPhone, setInternalPhone] = useState('');

  // Filtered admin list
  const filteredAdmins = useMemo(() => {
    return admins.filter(a => {
      return a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.department.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [admins, searchTerm]);

  // Open modal for adding
  const handleOpenAddModal = () => {
    setEditingAdmin(null);
    setEmployeeId(`201${Math.floor(100 + Math.random() * 900)}`);
    setName('');
    setPosition('เจ้าหน้าที่เทคโนโลยีสารสนเทศ');
    setDepartment('สำนักคอมพิวเตอร์');
    setEmail('');
    setInternalPhone('');
    setIsModalOpen(true);
  };

  // Open modal for editing
  const handleOpenEditModal = (admin: AdminUser) => {
    setEditingAdmin(admin);
    setEmployeeId(admin.employeeId);
    setName(admin.name);
    setPosition(admin.position);
    setDepartment(admin.department);
    setEmail(admin.email);
    setInternalPhone(admin.internalPhone);
    setIsModalOpen(true);
  };

  // Submit form
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId.trim() || !name.trim() || !email.trim()) {
      setSubmitError('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน');
      return;
    }

    if (!email.trim().endsWith('@bu.ac.th')) {
      setSubmitError('อีเมลของผู้ดูแลระบบต้องใช้โดเมนมหาวิทยาลัย @bu.ac.th เท่านั้น');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const targetId = editingAdmin ? editingAdmin.id : email.replace(/[@.]/g, '_');
      
      const newAdmin: AdminUser = {
        id: targetId,
        employeeId: employeeId.trim(),
        name: name.trim(),
        position: position.trim(),
        department: department.trim(),
        email: email.trim(),
        internalPhone: internalPhone.trim()
      };

      if (editingAdmin) {
        await onUpdateAdmin(newAdmin);
      } else {
        if (admins.some(a => a.email === newAdmin.email)) {
          throw new Error('อีเมลนี้ถูกบันทึกเป็นผู้ดูแลระบบอยู่แล้ว');
        }
        await onAddAdmin(newAdmin);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setSubmitError(err?.message || 'ไม่สามารถบันทึกข้อมูลได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-gray-100 shadow-xs">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-primary flex items-center gap-2">
            <span>ฐานข้อมูลผู้ดูแลระบบ (Admin User Registry)</span>
            <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-semibold font-mono">
              ทั้งหมด {admins.length} คน
            </span>
          </h2>
          <p className="text-sm text-text-sub mt-1">
            แผงควบคุมหลักเพื่อเพิ่ม แก้ไข หรือเพิกถอนสิทธิ์ของผู้บริหารระบบ เพื่อควบคุมความปลอดภัยของสถิติมหาวิทยาลัย
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/95 text-white font-medium text-sm py-2.5 px-4 rounded-lg shadow-sm transition-colors cursor-pointer"
          id="btn-add-admin-modal"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มผู้ดูแลระบบ</span>
        </button>
      </div>

      {/* Info Warning Card */}
      <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-warning shrink-0 mt-0.5" />
        <div className="text-xs text-amber-800 leading-relaxed">
          <p className="font-bold">⚠️ ข้อตกลงความปลอดภัยและการพิทักษ์สิทธิ์:</p>
          <p className="mt-1">
            ผู้ดูแลระบบมีสิทธิ์ระดับสูง (Full Admin Privileges) ในการเพิ่ม ลบ แก้ไข ข้อมูลนักศึกษา และแก้ไขข้อมูลสิทธิ์อาจารย์ กรุณากวดขันให้แน่ใจว่าได้ใช้ที่อยู่อีเมลจริงขององค์กร <span className="font-mono bg-amber-100/70 px-1 py-0.5 rounded-sm">@bu.ac.th</span> และไม่เปิดเผยช่องทางเข้าระบบกับผู้ไม่มีส่วนเกี่ยวข้อง
          </p>
        </div>
      </div>

      {/* List Card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-xs overflow-hidden">
        
        {/* Table Search */}
        <div className="p-5 border-b border-slate-100">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหาแอดมินตามชื่อ/รหัส/อีเมล..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 w-full bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all"
              id="admin-search-input"
            />
          </div>
        </div>

        {/* Admin table */}
        <div className="overflow-x-auto">
          {filteredAdmins.length === 0 ? (
            <div className="py-12 text-center text-text-sub">
              <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium">ไม่พบรายชื่อผู้ดูแลระบบตามการค้นหา</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse" id="admins-registry-table">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100 text-slate-700 text-xs font-semibold">
                  <th className="py-3.5 px-5">รหัสบุคลากร</th>
                  <th className="py-3.5 px-4">ชื่อ-นามสกุล</th>
                  <th className="py-3.5 px-4">ตำแหน่งบุคลากร</th>
                  <th className="py-3.5 px-4">หน่วยงานที่สังกัด</th>
                  <th className="py-3.5 px-4">ช่องทางติดต่อหลัก</th>
                  <th className="py-3.5 px-5 text-right no-print">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                {filteredAdmins.map(admin => {
                  const isSelf = admin.email === currentUserEmail;
                  const isProtectedRoot = admin.email === 'walailuk.p@bu.ac.th';

                  return (
                    <tr key={admin.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-5 font-bold text-slate-800 font-mono">{admin.employeeId}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-800">{admin.name}</span>
                          {isSelf && (
                            <span className="bg-success/10 text-success text-[9px] px-1.5 py-0.5 rounded-full font-bold">
                              คุณ
                            </span>
                          )}
                          {isProtectedRoot && (
                            <span className="bg-secondary/10 text-secondary text-[9px] px-1.5 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                              <UserCheck className="w-2.5 h-2.5" />
                              ระบบแกนหลัก
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">{admin.position}</td>
                      <td className="py-3 px-4 text-slate-700">{admin.department}</td>
                      <td className="py-3 px-4 space-y-1">
                        <div className="flex items-center gap-1 text-slate-500">
                          <Mail className="w-3 h-3 text-secondary shrink-0" />
                          <span className="font-mono">{admin.email}</span>
                        </div>
                        {admin.internalPhone && (
                          <div className="flex items-center gap-1 text-slate-500">
                            <Phone className="w-3 h-3 text-secondary shrink-0" />
                            <span>โทรภายใน: {admin.internalPhone}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-5 text-right space-x-1 shrink-0 no-print">
                        <button
                          onClick={() => handleOpenEditModal(admin)}
                          className="p-1 text-slate-500 hover:text-secondary hover:bg-slate-100 rounded-sm transition-colors cursor-pointer inline-block"
                          title="แก้ไขรายละเอียด"
                          id={`btn-edit-admin-${admin.id}`}
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (isProtectedRoot) {
                              alert("ไม่สามารถเพิกถอนสิทธิ์ของแอดมินแกนระบบหลักได้");
                              return;
                            }
                            if (isSelf) {
                              alert("ไม่สามารถลบสิทธิ์แอดมินของตนเองระหว่างทำงานอยู่ได้");
                              return;
                            }
                            if (confirm(`คุณแน่ใจที่จะลบผู้ดูแลระบบ ${admin.name}?`)) {
                              onDeleteAdmin(admin.id);
                            }
                          }}
                          disabled={isProtectedRoot || isSelf}
                          className="p-1 text-slate-400 hover:text-danger hover:bg-danger/5 rounded-sm transition-colors cursor-pointer inline-block disabled:opacity-40 disabled:hover:bg-transparent"
                          title="ลบผู้ดูแลระบบ"
                          id={`btn-delete-admin-${admin.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Admin Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="admin-form-modal">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl border border-slate-100 overflow-hidden">
            {/* Header */}
            <div className="bg-primary text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">
                  {editingAdmin ? `แก้ไขข้อมูลแอดมิน: ${editingAdmin.name}` : 'เพิ่มผู้ดูแลระบบใหม่'}
                </h3>
                <p className="text-xs text-white/80 mt-0.5">ระบุรายละเอียดบุคลากรส่วนกลางของฝ่ายบริหารเทคโนโลยี</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                id="btn-close-admin-modal"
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
                {/* Employee ID */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-700">รหัสบุคลากร</label>
                  <input
                    type="text"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    placeholder="เช่น 201010"
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden"
                    required
                    id="admin-employeeId-field"
                  />
                </div>

                {/* Name */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-700">ชื่อ-นามสกุล</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="เช่น นายสมพงษ์ เทคโนโลยี"
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden"
                    required
                    id="admin-name-field"
                  />
                </div>

                {/* Position */}
                <div className="flex flex-col gap-1 col-span-2">
                  <label className="text-xs font-semibold text-slate-700">ตำแหน่งหน้าที่</label>
                  <input
                    type="text"
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    placeholder="เช่น เจ้าหน้าที่วิเคราะห์ระบบข้อมูล, นักวิชาการคอมพิวเตอร์"
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden"
                    required
                    id="admin-position-field"
                  />
                </div>

                {/* Department */}
                <div className="flex flex-col gap-1 col-span-2">
                  <label className="text-xs font-semibold text-slate-700">สังกัด / หน่วยงาน</label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="เช่น สำนักคอมพิวเตอร์, ฝ่ายประกันคุณภาพการศึกษา"
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden"
                    required
                    id="admin-department-field"
                  />
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1 col-span-2">
                  <label className="text-xs font-semibold text-slate-700">อีเมลบุคลากร (ต้องเป็น @bu.ac.th)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={!!editingAdmin}
                    placeholder="เช่น sompong.a@bu.ac.th"
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden disabled:opacity-60"
                    required
                    id="admin-email-field"
                  />
                </div>

                {/* Phone */}
                <div className="flex flex-col gap-1 col-span-2">
                  <label className="text-xs font-semibold text-slate-700">เบอร์โทรภายในองค์กร</label>
                  <input
                    type="text"
                    value={internalPhone}
                    onChange={(e) => setInternalPhone(e.target.value)}
                    placeholder="เช่น 9999"
                    className="bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm px-3 py-2 focus:ring-2 focus:ring-secondary/20 focus:outline-hidden"
                    id="admin-phone-field"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 font-semibold text-xs py-2 px-4 rounded-lg cursor-pointer"
                  id="btn-cancel-admin-submit"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-primary hover:bg-primary/95 text-white font-semibold text-xs py-2 px-4 rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  id="btn-confirm-admin-submit"
                >
                  {isSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingAdmin ? 'บันทึกแก้ไขผู้ดูแลระบบ' : 'บันทึกเพิ่มสิทธิ์'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
