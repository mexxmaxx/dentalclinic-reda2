import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Trash2, 
  Edit, 
  CheckCircle, 
  Calendar, 
  DollarSign, 
  Camera, 
  Clock, 
  User, 
  Tag, 
  X, 
  PlusCircle,
  FileText,
  MessageSquare,
  ArrowUpDown,
  Building2,
  Lock,
  ChevronLeft,
  ChevronRight,
  Eye
} from 'lucide-react';
import { Patient, SessionLog, PatientPhoto } from '../types';

interface PatientsViewProps {
  patients: Patient[];
  selectedBranch: 'all' | 'branch_1' | 'branch_2';
  clinicConfig: { branch1Name: string; branch2Name: string; doctorName: string };
  onUpdatePatients: (updated: Patient[]) => void;
  selectedPatientId?: string;
  onClearSelectedPatient: () => void;
  onSelectPatient: (patientId: string) => void;
}

export default function PatientsView({
  patients,
  selectedBranch,
  clinicConfig,
  onUpdatePatients,
  selectedPatientId,
  onClearSelectedPatient,
  onSelectPatient,
}: PatientsViewProps) {
  // Local states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending' | 'completed'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showInstallmentModal, setShowInstallmentModal] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [compareBeforeId, setCompareBeforeId] = useState<string | null>(null);
  const [compareAfterId, setCompareAfterId] = useState<string | null>(null);

  // New patient modal fields
  const [pName, setPName] = useState('');
  const [pPhone, setPPhone] = useState('');
  const [pBranch, setPBranch] = useState<'branch_1' | 'branch_2'>('branch_1');
  const [pTotalCost, setPTotalCost] = useState('15000');
  const [pPaidAmount, setPPaidAmount] = useState('3000');
  const [pTotalSessions, setPTotalSessions] = useState('18');
  const [pPlan, setPPlan] = useState('');
  const [pNotes, setPNotes] = useState('');

  // Add Installment State
  const [instValue, setInstValue] = useState('');
  const [instNotes, setInstNotes] = useState('');

  // Add Session Log State
  const [sessionPhase, setSessionPhase] = useState('تغيير السلك وتنشيط');
  const [sessionDesc, setSessionDesc] = useState('');
  const [sessionCost, setSessionCost] = useState('0');

  // Photo upload caption
  const [photoTitle, setPhotoTitle] = useState('');
  const [photoCategory, setPhotoCategory] = useState<'before' | 'after' | 'progress'>('progress');

  // Filter & Search patients
  const currentBranchFiltered = patients.filter(p => selectedBranch === 'all' || p.clinicBranch === selectedBranch);
  const searchedPatients = currentBranchFiltered.filter(p => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = p.name.toLowerCase().includes(term) || p.phone.includes(term);
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activePatient = patients.find(p => p.id === selectedPatientId);

  // Add patient logic
  const handleAddPatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pPhone.trim()) return;

    const newPat: Patient = {
      id: `pat_${Date.now()}`,
      name: pName,
      phone: pPhone,
      clinicBranch: pBranch,
      totalSessions: parseInt(pTotalSessions) || 12,
      completedSessions: 0,
      startDate: new Date().toISOString().split('T')[0],
      nextAppointmentDate: '',
      nextAppointmentTime: '',
      status: 'active',
      treatmentPlan: pPlan || 'خطة تقويم عامة',
      totalCost: parseFloat(pTotalCost) || 0,
      paidAmount: parseFloat(pPaidAmount) || 0,
      notes: pNotes,
      sessionsHistory: [],
      photos: []
    };

    // If initial deposit exists, log as first session activity
    if (newPat.paidAmount > 0) {
      newPat.sessionsHistory.push({
        id: `s_${Date.now()}`,
        date: newPat.startDate,
        description: `الدفعة الأولى المقدمة عند تركيب التقويم بالعيادة`,
        phase: "دفعة مقدمة أولية",
        cost: newPat.paidAmount
      });
    }

    onUpdatePatients([newPat, ...patients]);
    setShowAddModal(false);

    // Reset fields
    setPName('');
    setPPhone('');
    setPTotalCost('15000');
    setPPaidAmount('3000');
    setPTotalSessions('18');
    setPPlan('');
    setPNotes('');
    
    // Automatically open the added patient
    onSelectPatient(newPat.id);
  };

  // Add Installment payment
  const handleAddInstallment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatient || !instValue) return;

    const paymentAmount = parseFloat(instValue) || 0;
    const updatedPatients = patients.map(p => {
      if (p.id === activePatient.id) {
        const newPaid = Math.min(p.totalCost, p.paidAmount + paymentAmount);
        const newLog: SessionLog = {
          id: `s_log_${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          description: instNotes || `قسط مالي مستلم من مرحلة العلاج`,
          phase: "دفعة أو قسط مالي",
          cost: paymentAmount
        };

        return {
          ...p,
          paidAmount: newPaid,
          sessionsHistory: [newLog, ...p.sessionsHistory]
        };
      }
      return p;
    });

    onUpdatePatients(updatedPatients);
    setShowInstallmentModal(false);
    setInstValue('');
    setInstNotes('');
  };

  // Add Clinical Session Log
  const handleAddSessionLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatient) return;

    const extraPaid = parseFloat(sessionCost) || 0;

    const updatedPatients = patients.map(p => {
      if (p.id === activePatient.id) {
        const newPaid = extraPaid > 0 ? Math.min(p.totalCost, p.paidAmount + extraPaid) : p.paidAmount;
        const newLog: SessionLog = {
          id: `sl_${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          description: sessionDesc || "تم تنشيط أسلاك التقويم ووضع أربطة جديدة للجلسة الدورية",
          phase: sessionPhase,
          cost: extraPaid
        };

        const newCompleted = Math.min(p.totalSessions, p.completedSessions + 1);

        return {
          ...p,
          completedSessions: newCompleted,
          paidAmount: newPaid,
          sessionsHistory: [newLog, ...p.sessionsHistory],
          // Auto switch to completed if all sessions are done
          status: newCompleted === p.totalSessions ? 'completed' : p.status
        };
      }
      return p;
    });

    onUpdatePatients(updatedPatients);
    setShowSessionModal(false);
    setSessionDesc('');
    setSessionCost('0');
  };

  // Upload Patient Photo (Base64 conversion)
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activePatient) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result as string;
      const newPhoto: PatientPhoto = {
        id: `photo_${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        title: photoTitle || (photoCategory === 'before' ? 'صورة قبل التقويم' : photoCategory === 'after' ? 'صورة بعد الاكتمال' : 'صورة متابعة دورية'),
        imageBlob: base64Data,
        category: photoCategory
      };

      const updatedPatients = patients.map(p => {
        if (p.id === activePatient.id) {
          return {
            ...p,
            photos: [newPhoto, ...p.photos]
          };
        }
        return p;
      });

      onUpdatePatients(updatedPatients);
      setPhotoTitle('');
    };
    reader.readAsDataURL(file);
  };

  // Delete patient
  const handleDeletePatient = (id: string) => {
    if (confirm('هل أنت متأكد تماماً من حذف سجل هذا المريض نهائياً بكافة صوره وجلساته؟ لا يمكن التراجع عن هذا الإجراء.')) {
      onUpdatePatients(patients.filter(p => p.id !== id));
      onClearSelectedPatient();
    }
  };

  // Toggle patient status directly
  const handleToggleStatus = (id: string, newStatus: 'active' | 'pending' | 'completed') => {
    const updated = patients.map(p => {
      if (p.id === id) {
        return { ...p, status: newStatus };
      }
      return p;
    });
    onUpdatePatients(updated);
  };

  return (
    <div className="space-y-6">
      {!activePatient ? (
        // LIST OF PATIENTS VIEW
        <div className="bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none shadow-none overflow-hidden font-sans">
          {/* Header Controls */}
          <div className="p-5 border-b border-black dark:border-[#E4E3E0] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-[#141414] dark:text-white">سجل مرضى عيادة تقويم الأسنان</h2>
              <p className="text-xs text-zinc-500 mt-1">عرض ومتابعة كافة حالات التقويم الفعالة وتفاصيل الدفع والمواعيد</p>
            </div>
            
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-black text-white dark:bg-[#E4E3E0] dark:text-black font-black px-4 py-2.5 rounded-none text-xs flex items-center justify-center gap-2 border border-black dark:border-transparent hover:bg-[#25D366] hover:text-black cursor-pointer transition-colors"
            >
              <Plus size={14} />
              تسجيل مريض تقويم جديد
            </button>
          </div>

          {/* Search, filters line */}
          <div className="p-4 bg-[#E4E3E0]/30 dark:bg-[#141414]/30 border-b border-black dark:border-[#E4E3E0] flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute right-3 top-3 text-black dark:text-white opacity-60">
                <Search size={14} />
              </span>
              <input
                type="text"
                placeholder="ابحث بالاسم بالكامل أو برقم الهاتف الجوال..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none pr-10 pl-4 py-2 text-xs text-current outline-hidden font-bold focus:border-[#25D366] transition-colors"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-none text-[11px] font-black uppercase tracking-wider font-mono border transition-colors ${statusFilter === 'all' ? 'bg-black text-white dark:bg-[#E4E3E0] dark:text-black border-black dark:border-transparent' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black dark:border-[#E4E3E0] hover:bg-black/5'}`}
              >
                الكل ({currentBranchFiltered.length})
              </button>
              <button
                onClick={() => setStatusFilter('active')}
                className={`px-3 py-1.5 rounded-none text-[11px] font-black uppercase tracking-wider font-mono border transition-colors ${statusFilter === 'active' ? 'bg-[#25D366]/20 text-emerald-700 dark:text-[#25D366] border-[#25D366]' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black dark:border-[#E4E3E0] hover:bg-black/5'}`}
              >
                نشط ({currentBranchFiltered.filter(p => p.status === 'active').length})
              </button>
              <button
                onClick={() => setStatusFilter('pending')}
                className={`px-3 py-1.5 rounded-none text-[11px] font-black uppercase tracking-wider font-mono border transition-colors ${statusFilter === 'pending' ? 'bg-amber-500/25 text-amber-700 dark:text-amber-500 border-amber-500' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black dark:border-[#E4E3E0] hover:bg-black/5'}`}
              >
                غائب ({currentBranchFiltered.filter(p => p.status === 'pending').length})
              </button>
              <button
                onClick={() => setStatusFilter('completed')}
                className={`px-3 py-1.5 rounded-none text-[11px] font-black uppercase tracking-wider font-mono border transition-colors ${statusFilter === 'completed' ? 'bg-zinc-500/20 text-zinc-700 dark:text-zinc-300 border-zinc-500' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black dark:border-[#E4E3E0] hover:bg-black/5'}`}
              >
                منتهي ({currentBranchFiltered.filter(p => p.status === 'completed').length})
              </button>
            </div>
          </div>

          {/* Patients list table */}
          {searchedPatients.length === 0 ? (
            <div className="text-center py-20 border-t border-black dark:border-[#E4E3E0]">
              <Users size={32} className="mx-auto text-black dark:text-white opacity-40 mb-3" />
              <p className="text-[#141414] dark:text-white text-xs font-black">لم يتم العثور على أي مريض تقويم يطابق شروط الفلترة أو البحث</p>
              <p className="text-[10px] text-zinc-500 mt-1">امسح الكلمات في شريط البحث أو أضف مريض جديد مباشرة</p>
            </div>
          ) : (
            <div className="overflow-x-auto w-full select-none">
              <table className="w-full border-collapse text-right">
                <thead>
                  <tr className="bg-[#E4E3E0]/20 text-[#141414] dark:text-white text-[10px] font-black uppercase tracking-wider border-b border-black dark:border-[#E4E3E0]">
                    <th className="p-3 border-l border-black/10 dark:border-white/10">اسم المريض والهاتف</th>
                    <th className="p-3 border-l border-black/10 dark:border-white/10">العيادة الفرعية</th>
                    <th className="p-3 border-l border-black/10 dark:border-white/10">الموعد القادم</th>
                    <th className="p-3 border-l border-black/10 dark:border-white/10">رقم الجلسة الحالية</th>
                    <th className="p-3 border-l border-black/10 dark:border-white/10">مستوى التقدم</th>
                    <th className="p-3 border-l border-black/10 dark:border-white/10">المستحقات المالية</th>
                    <th className="p-3 border-l border-black/10 dark:border-white/10">الوضعية</th>
                    <th className="p-3 text-left">التفاصيل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10 dark:divide-white/10">
                  {searchedPatients.map((pat) => {
                    const progressPercent = Math.round((pat.completedSessions / pat.totalSessions) * 100) || 0;
                    const remainingCost = pat.totalCost - pat.paidAmount;
                    
                    return (
                      <tr key={pat.id} className="hover:bg-[#E4E3E0]/10 dark:hover:bg-white/5 transition-colors">
                        <td className="p-3 border-l border-black/10 dark:border-white/10">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 text-[11px] font-black rounded-none border border-black dark:border-white bg-[#E4E3E0]/30 text-[#141414] dark:text-white flex items-center justify-center flex-shrink-0">
                              {pat.name.slice(0, 2)}
                            </div>
                            <div>
                              <button 
                                onClick={() => onSelectPatient(pat.id)}
                                className="font-black text-xs text-[#141414] dark:text-white hover:text-[#25D366] hover:underline text-right"
                              >
                                {pat.name}
                              </button>
                              <div className="text-[10px] text-zinc-500 font-mono mt-0.5">{pat.phone}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-3 text-xs text-[#141414]/85 dark:text-[#E4E3E0]/85 border-l border-black/10 dark:border-white/10">
                          <span className="inline-flex items-center gap-1 font-bold">
                            <Building2 size={12} className="text-zinc-500" />
                            {pat.clinicBranch === 'branch_1' ? clinicConfig.branch1Name : clinicConfig.branch2Name}
                          </span>
                        </td>
                        <td className="p-3 text-xs font-medium text-slate-750 dark:text-slate-205 border-l border-black/10 dark:border-white/10">
                          {pat.nextAppointmentDate ? (
                            <span className="bg-[#25D366]/10 text-emerald-800 dark:text-[#25D366] border border-[#25D366]/30 px-2 py-0.5 font-bold text-[10px] inline-flex items-center gap-1 rounded-none">
                              <Calendar size={11} />
                              {pat.nextAppointmentDate} {pat.nextAppointmentTime}
                            </span>
                          ) : (
                            <span className="text-zinc-500 font-mono text-[10px]">لم يحدد موعد</span>
                          )}
                        </td>
                        <td className="p-3 text-xs font-black text-[#141414] dark:text-white border-l border-black/10 dark:border-white/10 font-mono">
                          {pat.completedSessions} / {pat.totalSessions} جلسة
                        </td>
                        <td className="p-3 border-l border-black/10 dark:border-white/10">
                          <div className="w-24 bg-[#E4E3E0]/50 dark:bg-zinc-800 border border-black/20 h-2 rounded-none overflow-hidden">
                            <div className="bg-[#25D366] h-full rounded-none transition-all duration-300" style={{ width: `${progressPercent}%` }}></div>
                          </div>
                          <div className="text-[9px] text-zinc-500 mt-1 font-black font-mono">{progressPercent}% تم رصّه</div>
                        </td>
                        <td className="p-3 text-xs border-l border-black/10 dark:border-white/10 font-mono">
                          <div className="font-black text-[#141414] dark:text-white">
                            {pat.paidAmount.toLocaleString()} ج.م مسدد
                          </div>
                          <div className={`text-[10px] font-black mt-0.5 ${remainingCost > 0 ? 'text-amber-650' : 'text-emerald-500'}`}>
                            {remainingCost > 0 ? `متبقي ${remainingCost.toLocaleString()} ج.م` : 'مكتمل الدفع ✓'}
                          </div>
                        </td>
                        <td className="p-3 border-l border-black/10 dark:border-white/10">
                          <span className={`inline-block border text-[10px] font-black px-2 py-0.5 rounded-none ${
                            pat.status === 'active' ? 'bg-[#25D366]/10 text-emerald-800 dark:text-[#25D366] border-[#25D366]' : 
                            pat.status === 'pending' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-500 border-amber-500' : 
                            'bg-zinc-500/10 text-zinc-700 dark:text-zinc-350 border-zinc-500'
                          }`}>
                            {pat.status === 'active' ? 'نشط ومستمر' : pat.status === 'pending' ? 'غائب ومفتوح' : 'منتهي العلاج'}
                          </span>
                        </td>
                        <td className="p-3 text-left">
                          <button
                            onClick={() => onSelectPatient(pat.id)}
                            className="text-[10px] bg-black text-white hover:bg-[#25D366] hover:text-black border border-black dark:border-white dark:bg-white dark:text-black hover:dark:text-black px-2 py-1 rounded-none font-black transition-colors cursor-pointer"
                          >
                            الملف الرقمي
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        // COMPREHENSIVE PATIENT RECORD (SUB-PANEL / CORE CARD)
        <div className="space-y-6">
          {/* Back Nav Header */}
          <div className="flex items-center justify-between">
            <button
               onClick={onClearSelectedPatient}
               className="text-[#141414] dark:text-white bg-[#E4E3E0]/30 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black px-4 py-2 border border-black dark:border-[#E4E3E0] rounded-none text-xs font-black inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>← العودة لجميع المرضى</span>
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => handleToggleStatus(activePatient.id, 'active')}
                className={`px-3 py-1.5 rounded-none text-xs font-black transition-colors border ${activePatient.status === 'active' ? 'bg-[#25D366]/20 text-emerald-800 dark:text-[#25D366] border-[#25D366]' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black dark:border-[#E4E3E0] hover:bg-black/5'}`}
              >
                تنشيد كنشط
              </button>
              <button
                onClick={() => handleToggleStatus(activePatient.id, 'pending')}
                className={`px-3 py-1.5 rounded-none text-xs font-black transition-colors border ${activePatient.status === 'pending' ? 'bg-amber-500/25 text-amber-800 dark:text-amber-500 border-amber-500' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black dark:border-[#E4E3E0] hover:bg-black/5'}`}
              >
                تحويل لغائب (معلق)
              </button>
              <button
                onClick={() => handleDeletePatient(activePatient.id)}
                className="p-2 text-red-500 hover:text-white hover:bg-red-650 bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none transition-colors cursor-pointer"
                title="حذف سجل المريض بالكامل"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {/* Core Profile Card */}
          <div className="bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-[#E4E3E0]/30 border border-black dark:border-white rounded-none flex items-center justify-center text-lg font-black text-[#141414] dark:text-white">
                  {activePatient.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-base font-black text-[#141414] dark:text-white">{activePatient.name}</h2>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5">
                    <span className="text-xs text-zinc-500 font-bold">الهاتف: {activePatient.phone}</span>
                    <span className="w-1 h-1 bg-black dark:bg-white rounded-full"></span>
                    <span className="text-xs text-[#141414] dark:text-white font-black bg-[#E4E3E0]/40 border border-black/20 px-2 py-0.5 rounded-none flex items-center gap-1">
                      <Building2 size={11} />
                      {activePatient.clinicBranch === 'branch_1' ? clinicConfig.branch1Name : clinicConfig.branch2Name}
                    </span>
                    <span className="w-1 h-1 bg-black dark:bg-white rounded-full"></span>
                    <span className="text-xs text-zinc-500 font-mono">البداية: {activePatient.startDate}</span>
                  </div>
                </div>
              </div>

              {/* Whatsapp trigger */}
              <button
                onClick={() => {
                  const text = `مرحباً دكتور أحمد 🦷\nالمريض: ${activePatient.name}\nيتواصل بخصوص التقويم.`;
                  window.open(`https://wa.me/2${activePatient.phone}?text=${encodeURIComponent(text)}`, '_blank');
                }}
                className="bg-[#25D366] hover:bg-black hover:text-[#25D366] text-black font-black px-4 py-2 border border-black rounded-none text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>📲</span>
                مراسلة واتساب فورية
              </button>
            </div>

            {/* Treatment goals text area */}
            <div className="mt-6 p-4 bg-[#E4E3E0]/30 dark:bg-[#141414]/10 rounded-none space-y-2 border border-black dark:border-[#E4E3E0]/30">
              <span className="text-xs font-black text-[#141414] dark:text-white opacity-80 block">🎯 خطة وأهداف العلاج الكاملة:</span>
              <p className="text-xs text-[#141414] dark:text-white font-bold leading-relaxed">{activePatient.treatmentPlan}</p>
              {activePatient.notes && (
                <div className="pt-2 border-t border-black dark:border-[#E4E3E0]/30 text-xs text-zinc-500">
                  <span className="font-black text-[#141414] dark:text-white block mb-1">📝 ملاحظات إكلينيكية عامة:</span>
                  {activePatient.notes}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Column LEFT: Sessions log & Installment ledger (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Active Installment / Ledger Box */}
              <div className="bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none p-5">
                <div className="flex items-center justify-between border-b border-black dark:border-[#E4E3E0] pb-4 mb-4">
                  <div>
                    <h3 className="text-xs font-black uppercase text-[#141414] dark:text-white">💰 الحساب المالي والأقساط</h3>
                    <p className="text-xs text-zinc-500">تتبع المبلغ الإجمالي للتقويم، والمدفوع حتى اليوم</p>
                  </div>
                  <button
                    onClick={() => setShowInstallmentModal(true)}
                    className="bg-black hover:bg-[#25D366] text-white hover:text-black dark:bg-white dark:text-black hover:dark:text-black border border-black font-black text-xs px-3 py-1.5 rounded-none transition-colors cursor-pointer"
                  >
                    + استلام قسط / دفعة مالية
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-5 select-none font-mono">
                  <div className="bg-[#E4E3E0]/30 border border-black p-3 text-center">
                    <span className="text-[10px] text-zinc-500 block mb-1">التكلفة الإجمالية</span>
                    <span className="text-sm font-black text-[#141414] dark:text-white">
                      {activePatient.totalCost.toLocaleString()} <span className="text-[10px] font-normal">ج.م</span>
                    </span>
                  </div>
                  
                  <div className="bg-[#25D366]/10 border border-[#25D366]/40 p-3 text-center">
                    <span className="text-[10px] text-emerald-700 dark:text-[#25D366] block mb-1">إجمالي المسدد</span>
                    <span className="text-sm font-black text-[#25D366]">
                      {activePatient.paidAmount.toLocaleString()} <span className="text-[10px] font-normal">ج.م</span>
                    </span>
                  </div>

                  <div className="bg-amber-500/10 border border-amber-500/40 p-3 text-center">
                    <span className="text-[10px] text-amber-700 dark:text-amber-500 block mb-1">المتبقي المطلوب</span>
                    <span className="text-sm font-black text-amber-600">
                      {(activePatient.totalCost - activePatient.paidAmount).toLocaleString()} <span className="text-[10px] font-normal">ج.م</span>
                    </span>
                  </div>
                </div>

                {/* Progress bar visualizer */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] font-black font-mono">
                    <span className="text-zinc-500">نسبة التحصيل المالي للفاتورة</span>
                    <span className="text-[#25D366]">
                      {Math.round((activePatient.paidAmount / activePatient.totalCost) * 100) || 0}%
                    </span>
                  </div>
                  <div className="bg-[#E4E3E0]/50 dark:bg-zinc-800 border border-black/20 h-2 w-full rounded-none overflow-hidden">
                    <div 
                      className="bg-[#25D366] h-full rounded-none transition-all duration-300"
                      style={{ width: `${Math.round((activePatient.paidAmount / activePatient.totalCost) * 100) || 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Sessions Logs history list */}
              <div className="bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none p-5">
                <div className="flex items-center justify-between border-b border-black dark:border-[#E4E3E0] pb-4 mb-4">
                  <div>
                    <h3 className="text-xs font-black uppercase text-[#141414] dark:text-white">📝 سجل الزيارات وملاحظات كل زيارة</h3>
                    <p className="text-xs text-zinc-500">تدوين نوع التنشيط، مقاس السلك، وتفاصيل العمل الإكلينيكية</p>
                  </div>
                  <button
                    onClick={() => setShowSessionModal(true)}
                    className="bg-black hover:bg-[#25D366] text-white hover:text-black dark:bg-white dark:text-black hover:dark:text-black border border-black font-black text-xs px-3 py-1.5 rounded-none transition-colors cursor-pointer"
                  >
                    + تسجيل زيارة جديدة وتنشيط التقويم
                  </button>
                </div>

                {/* Counter indicator */}
                <div className="flex justify-between items-center text-xs pb-4 bg-black/5 dark:bg-white/5 p-3 rounded-none border border-black dark:border-[#E4E3E0] mb-4 font-mono">
                  <span className="font-black text-zinc-500">عدد الزيارات الفعلية الموثقة:</span>
                  <span className="font-black border border-black bg-white dark:bg-black text-[#141414] dark:text-white px-3 py-1 rounded-none text-xs">
                    {activePatient.completedSessions} من {activePatient.totalSessions} جلسة تقويم
                  </span>
                </div>

                {activePatient.sessionsHistory.length === 0 ? (
                  <div className="text-center py-12 text-zinc-500 text-xs font-bold border border-dashed border-black/20">
                    <p className="font-black mb-1">لا توجد تفاصيل زيارات مسجلة للمريض حتى الآن 📋</p>
                    اضغط على الزر بالأعلى لكتابة تفاصيل الزيارة الأولى وتأكيد الزيارة.
                  </div>
                ) : (
                  <div className="relative border-r border-black dark:border-[#E4E3E0] pr-4 space-y-6">
                    {activePatient.sessionsHistory.map((item) => (
                      <div key={item.id} className="relative">
                        {/* Square bullet on timeline */}
                        <div className="absolute top-1.5 -right-[20px] w-2 h-2 bg-black dark:bg-[#E4E3E0] border border-black"></div>
                        
                        <div className="bg-[#E4E3E0]/30 dark:bg-[#141414]/10 p-3.5 rounded-none space-y-2 border border-black dark:border-[#E4E3E0]/30">
                          <div className="flex items-center justify-between text-[11px] font-mono">
                            <span className="bg-[#E4E3E0]/50 text-black dark:bg-white/15 dark:text-white px-2 py-0.5 border border-black/30 rounded-none font-black">
                              {item.phase}
                            </span>
                            <span className="text-zinc-500 font-black flex items-center gap-1">
                              <Clock size={11} className="text-zinc-500" />
                              {item.date}
                            </span>
                          </div>
                          
                          <p className="text-xs text-[#141414] dark:text-white font-bold leading-relaxed">
                            {item.description}
                          </p>

                          {item.cost > 0 && (
                            <div className="text-[10px] font-black text-emerald-600 font-mono">
                              💵 تم تسديد أقساط {item.cost.toLocaleString()} ج.م خلال هذه الزيارة
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Column RIGHT: Gallery & Before/After comparative (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Photo section */}
              <div className="bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none p-5">
                <div className="border-b border-black dark:border-[#E4E3E0] pb-3 mb-4">
                  <h3 className="text-xs font-black uppercase text-[#141414] dark:text-white">📸 صور تقويم الحالة (قبل / بعد)</h3>
                  <p className="text-xs text-zinc-500">إلتقاط أو رفع صور من الكاميرا أو الجهاز لمقارنة تقدم الحالة</p>
                </div>

                {/* Upload tools */}
                <div className="bg-[#E4E3E0]/30 dark:bg-[#141414]/10 p-4 border border-black rounded-none space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-zinc-500 block">وصف أو عنوان الصورة:</label>
                    <input
                      type="text"
                      placeholder="مثال: الأسبوع 12, الفك العلوي"
                      value={photoTitle}
                      onChange={(e) => setPhotoTitle(e.target.value)}
                      className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-2.5 py-1.5 text-xs text-current outline-hidden font-bold focus:border-[#25D366]"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-1 select-none font-mono">
                    <button
                      type="button"
                      onClick={() => setPhotoCategory('before')}
                      className={`py-1 rounded-none text-[10px] border font-black transition-colors ${photoCategory === 'before' ? 'bg-black text-white dark:bg-[#E4E3E0] dark:text-black border-black' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black/30'}`}
                    >
                      قبل العلاج
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoCategory('progress')}
                      className={`py-1 rounded-none text-[10px] border font-black transition-colors ${photoCategory === 'progress' ? 'bg-black text-white dark:bg-[#E4E3E0] dark:text-black border-black/30' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black/30'}`}
                    >
                      متابعة
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoCategory('after')}
                      className={`py-1 rounded-none text-[10px] border font-black transition-colors ${photoCategory === 'after' ? 'bg-black text-white dark:bg-[#E4E3E0] dark:text-black border-black' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black/30'}`}
                    >
                      بعد التقويم
                    </button>
                  </div>

                  <div className="relative">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      id="photo-uploader"
                      className="hidden" 
                    />
                    <label 
                      htmlFor="photo-uploader"
                      className="w-full bg-black text-[#25D366] dark:bg-white dark:text-black hover:bg-black/80 font-black py-2 px-3 rounded-none text-xs border border-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Camera size={14} />
                      إضافة صورة للملف
                    </label>
                  </div>
                </div>

                {/* Photo List */}
                {activePatient.photos.length === 0 ? (
                  <div className="text-center py-10 text-zinc-500 text-xs">
                    <p className="font-black text-zinc-500">لم تُرفع أي صور لهذا الملف 📷</p>
                    أضف صور لمقارنتها لاحقاً وتوثيق النجاح
                  </div>
                ) : (
                  <div className="mt-4 space-y-4">
                    <span className="text-xs font-black text-[#141414] dark:text-white opacity-80 block">الصور المرفوعة:</span>
                    <div className="grid grid-cols-2 gap-2 select-none">
                      {activePatient.photos.map((ph) => (
                        <div key={ph.id} className="group relative bg-[#E4E3E0]/30 dark:bg-[#141414]/20 rounded-none border border-black p-1">
                          <img 
                            src={ph.imageBlob} 
                            alt={ph.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-24 object-cover rounded-none border border-black/10"
                          />
                          <div className="absolute top-1 right-1">
                            <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 border border-black text-white ${ph.category === 'before' ? 'bg-amber-600' : ph.category === 'after' ? 'bg-emerald-600' : 'bg-[#141414]'}`}>
                              {ph.category === 'before' ? 'قبل' : ph.category === 'after' ? 'بعد' : 'متابعة'}
                            </span>
                          </div>
                          <div className="p-1">
                            <p className="text-[10px] font-black text-current truncate">{ph.title}</p>
                            <span className="text-[8px] text-zinc-500 font-mono">{ph.date}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Comparative Picker tools */}
                    <div className="mt-4 border-t border-black dark:border-[#E4E3E0] pt-3 space-y-3 select-none font-sans">
                      <span className="text-xs font-black text-[#141414] dark:text-white">🎛️ أداة المقارنة المزدوجة قبل وبعد</span>
                      <div className="grid grid-cols-2 gap-2 font-mono">
                        <select 
                          className="w-full bg-white dark:bg-[#1C1C1A] border border-black text-[11px] font-bold rounded-none p-1 focus:border-[#25D366]"
                          onChange={(e) => setCompareBeforeId(e.target.value)}
                          value={compareBeforeId || ''}
                        >
                          <option value="">اختر صورة (قبل)</option>
                          {activePatient.photos.map(p => (
                            <option key={p.id} value={p.id}>{p.title} ({p.category})</option>
                          ))}
                        </select>

                        <select 
                          className="w-full bg-white dark:bg-[#1C1C1A] border border-black text-[11px] font-bold rounded-none p-1 focus:border-[#25D366]"
                          onChange={(e) => setCompareAfterId(e.target.value)}
                          value={compareAfterId || ''}
                        >
                          <option value="">اختر صورة (بعد)</option>
                          {activePatient.photos.map(p => (
                            <option key={p.id} value={p.id}>{p.title} ({p.category})</option>
                          ))}
                        </select>
                      </div>

                      {/* Display comparison slider */}
                      {compareBeforeId && compareAfterId && (
                        <div className="p-2 border border-black bg-[#E4E3E0]/30 rounded-none space-y-2">
                          <span className="text-[10px] text-black font-black block text-center">مقارنة بصرية مباشرة للتقويم</span>
                          <div className="grid grid-cols-2 gap-1.5">
                            <div>
                              <span className="text-[9px] font-black text-zinc-500 block text-center mb-0.5">صورة (أ)</span>
                              <img 
                                src={activePatient.photos.find(p => p.id === compareBeforeId)?.imageBlob} 
                                className="w-full h-24 object-cover rounded-none border border-black" 
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div>
                              <span className="text-[9px] font-black text-zinc-500 block text-center mb-0.5">صورة (ب)</span>
                              <img 
                                src={activePatient.photos.find(p => p.id === compareAfterId)?.imageBlob} 
                                className="w-full h-24 object-cover rounded-none border border-black" 
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                )}
              </div>

            </div>

          </div>
        </div>
      )}

      {/* MODAL 1: ADD PATIENT FORM */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-150 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1C1C1A] rounded-none border-2 border-black w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-black dark:border-[#E4E3E0] pb-3">
              <h3 className="font-black text-xs uppercase text-[#141414] dark:text-white">تسجيل مريض تقويم أسنان جديد</h3>
              <button onClick={() => setShowAddModal(false)} className="text-black dark:text-white hover:text-[#25D366] cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddPatient} className="space-y-4 text-right">
              {/* Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">اسم المريض بالكامل:</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: يوسف حسين علي"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold outline-hidden focus:border-[#25D366]"
                />
              </div>

              {/* Phone & branch */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-500 block">الهاتف المحمول (واتساب):</label>
                  <input
                    type="tel"
                    required
                    placeholder="مثال: 01012345678"
                    value={pPhone}
                    onChange={(e) => setPPhone(e.target.value)}
                    className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold outline-hidden focus:border-[#25D366]"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-500 block">الفرع / العيادة الملحق بها:</label>
                  <select
                    value={pBranch}
                    onChange={(e) => setPBranch(e.target.value as 'branch_1' | 'branch_2')}
                    className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold outline-hidden"
                  >
                    <option value="branch_1">{clinicConfig.branch1Name}</option>
                    <option value="branch_2">{clinicConfig.branch2Name}</option>
                  </select>
                </div>
              </div>

              {/* Cost & Initial Deposit */}
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-500 block">تكلفة خطة العلاج:</label>
                  <input
                    type="number"
                    value={pTotalCost}
                    onChange={(e) => setPTotalCost(e.target.value)}
                    className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold outline-hidden"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-500 block">الدفعة الأولى المقدمة:</label>
                  <input
                    type="number"
                    value={pPaidAmount}
                    onChange={(e) => setPPaidAmount(e.target.value)}
                    className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-500 block">عدد الزيارات المتوقع:</label>
                  <input
                    type="number"
                    value={pTotalSessions}
                    onChange={(e) => setPTotalSessions(e.target.value)}
                    className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold outline-hidden"
                  />
                </div>
              </div>

              {/* Treatment Goals description */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">خطة العلاج (طبيعة الحالات وعلاجها):</label>
                <textarea
                  rows={2}
                  placeholder="مثال: تصحيح العضة المفتوحة، توسيع الفك العلوي، رص الفكين..."
                  value={pPlan}
                  onChange={(e) => setPPlan(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold outline-hidden"
                />
              </div>

              {/* Clinical notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">ملاحظات سريرية أولية:</label>
                <textarea
                  rows={2}
                  placeholder="ملاحظات الحساسية، صحة الأسنان ونظافتها، عادات المريض..."
                  value={pNotes}
                  onChange={(e) => setPNotes(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold outline-hidden"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-black bg-[#E4E3E0]/70 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black border border-black text-[#141414] rounded-none transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-black bg-[#25D366] text-black border border-black hover:bg-black hover:text-[#25D366] rounded-none transition-colors"
                >
                  حفظ وتسجيل المريض ✓
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD INSTALLMENT */}
      {showInstallmentModal && activePatient && (
        <div className="fixed inset-0 bg-black/60 z-150 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1C1C1A] rounded-none border-2 border-black w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-black dark:border-[#E4E3E0] pb-3">
              <h3 className="font-black text-xs uppercase text-[#141414] dark:text-white">استلام دفعة أو قسط تقويم مالي</h3>
              <button onClick={() => setShowInstallmentModal(false)} className="text-black dark:text-white hover:text-[#25D366] cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddInstallment} className="space-y-3 text-right">
              <div>
                <span className="text-[10px] font-black uppercase text-zinc-500">المريض:</span>
                <p className="font-bold text-xs text-current mb-2">{activePatient.name}</p>
                <span className="text-xs font-black block text-amber-600">
                  المبلغ المتبقي المعلق حتى الآن: {(activePatient.totalCost - activePatient.paidAmount).toLocaleString()} ج.م
                </span>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">مبلغ القسط المحصل:</label>
                <input
                  type="number"
                  required
                  placeholder="مثال: 1000"
                  value={instValue}
                  onChange={(e) => setInstValue(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold outline-hidden focus:border-[#25D366]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">وصف أو تعليق الدفعة:</label>
                <input
                  type="text"
                  placeholder="مثال: القسط المالي للشهر الثالث - قسط السلسلة"
                  value={instNotes}
                  onChange={(e) => setInstNotes(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold outline-hidden focus:border-[#25D366]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowInstallmentModal(false)}
                  className="px-4 py-2 text-xs font-black bg-[#E4E3E0]/70 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black border border-black text-[#141414] rounded-none transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-black bg-[#25D366] text-black border border-black hover:bg-black hover:text-[#25D366] rounded-none transition-colors"
                >
                  تأكيد استلام الدفعة ✓
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD CLINICAL VISIT NOTE */}
      {showSessionModal && activePatient && (
        <div className="fixed inset-0 bg-black/60 z-150 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1C1C1A] rounded-none border-2 border-black w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-black dark:border-[#E4E3E0] pb-3">
              <h3 className="font-black text-xs uppercase text-[#141414] dark:text-white">توثيق وتسجيل زيارة التقويم الحالية</h3>
              <button onClick={() => setShowSessionModal(false)} className="text-black dark:text-white hover:text-[#25D366] cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddSessionLog} className="space-y-3 text-right">
              <div>
                <span className="text-[10px] font-black uppercase text-zinc-500">اسم المريض:</span>
                <p className="font-black text-xs text-[#25D366] mb-2">{activePatient.name}</p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">إجراء الزيارة الرئيسي (طبيعة الجلسة):</label>
                <select
                  value={sessionPhase}
                  onChange={(e) => setSessionPhase(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold"
                >
                  <option value="تغيير السلك وتنشيط">تغيير السلك وتنشيط</option>
                  <option value="تعديل زاوية براكيت مكسورة">تعديل زاوية براكيت مكسورة</option>
                  <option value="تركيب سلسلة مطاطية Power Chain">تركيب سلسلة مطاطية Power Chain</option>
                  <option value="أخذ مقاسات وتجربة الطبعة الكروم">أخذ مقاسات وتجربة الطبعة الكروم</option>
                  <option value="أربطة وإغلاق فراغات الأمامية">أربطة وإغلاق فراغات الأمامية</option>
                  <option value="زيارة فحص ومتابعة الإطباق">زيارة فحص ومتابعة الإطباق</option>
                  <option value="فك أجهزة التقويم والتنظيف">فك أجهزة التقويم والتنظيف</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">التفاصيل السريرية الكاملة المنجزة:</label>
                <textarea
                  rows={3}
                  required
                  placeholder="وصف تفصيلي للعمل المنجز: نوع السلك، الاستجابة، زوايا الدوران، الشد المستخدم..."
                  value={sessionDesc}
                  onChange={(e) => setSessionDesc(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold outline-hidden focus:border-[#25D366]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">أقساط مالية مدفوعة في هذه الجلسة (اختياري):</label>
                <input
                  type="number"
                  placeholder="0 (دعه صفراً إن لم يكن هناك تسديد حالي)"
                  value={sessionCost}
                  onChange={(e) => setSessionCost(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSessionModal(false)}
                  className="px-4 py-2 text-xs font-black bg-[#E4E3E0]/70 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black border border-black text-[#141414] rounded-none transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-black bg-[#25D366] text-black border border-black hover:bg-black hover:text-[#25D366] rounded-none transition-colors"
                >
                  تأكيد الزيارة وحفظ الملاحظات ✓
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
