import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  Trash2, 
  X, 
  CheckCircle, 
  User, 
  Phone, 
  Filter, 
  Smartphone, 
  Building2,
  AlertCircle
} from 'lucide-react';
import { Appointment, Patient } from '../types';

interface AppointmentsViewProps {
  appointments: Appointment[];
  patients: Patient[];
  selectedBranch: 'all' | 'branch_1' | 'branch_2';
  clinicConfig: { branch1Name: string; branch2Name: string; doctorName: string };
  onUpdateAppointments: (updated: Appointment[]) => void;
  onUpdatePatients: (updated: Patient[]) => void;
  onSelectPatient: (patientId: string) => void;
}

export default function AppointmentsView({
  appointments,
  patients,
  selectedBranch,
  clinicConfig,
  onUpdateAppointments,
  onUpdatePatients,
  onSelectPatient,
}: AppointmentsViewProps) {
  // Local states
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTabDay, setActiveTabDay] = useState<'all' | 'today' | 'tomorrow' | 'week'>('all');
  
  // New Appointment Form State
  const [aPatientName, setAPatientName] = useState('');
  const [aPatientPhone, setAPatientPhone] = useState('');
  const [aDate, setADate] = useState('');
  const [aTime, setATime] = useState('11:00');
  const [aType, setAType] = useState<'ortho_session' | 'consultation' | 'fitting' | 'general_clean' | 'other'>('ortho_session');
  const [aBranch, setABranch] = useState<'branch_1' | 'branch_2'>('branch_1');
  const [aNotes, setANotes] = useState('');

  const todayStr = "2026-05-27"; // Unified Clinic Date (matching mock context)
  const tomorrowStr = "2026-05-28";

  // Filter schedules based on active branch & active day tabs
  const filteredBranchAppts = appointments.filter(a => selectedBranch === 'all' || a.clinicBranch === selectedBranch);
  
  const finalFilteredAppts = filteredBranchAppts.filter(appt => {
    if (activeTabDay === 'today') return appt.date === todayStr;
    if (activeTabDay === 'tomorrow') return appt.date === tomorrowStr;
    if (activeTabDay === 'week') {
      // Show near upcoming (from May 26 to June 3 approx)
      return new Date(appt.date) >= new Date('2026-05-26') && new Date(appt.date) <= new Date('2026-06-05');
    }
    return true; // All
  }).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  // Book appointment
  const handleAddAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aPatientName.trim() || !aPatientPhone.trim() || !aDate) return;

    // Check if patient exists to link their profile
    const existingPatient = patients.find(p => p.name.trim() === aPatientName.trim() || p.phone === aPatientPhone);

    const newAppt: Appointment = {
      id: `app_${Date.now()}`,
      patientId: existingPatient?.id,
      patientName: aPatientName,
      patientPhone: aPatientPhone,
      date: aDate,
      time: aTime,
      type: aType,
      clinicBranch: aBranch,
      status: 'scheduled',
      notes: aNotes
    };

    const newAppts = [newAppt, ...appointments];
    onUpdateAppointments(newAppts);

    // If existing patient linked, update their nextAppointment date and time
    if (existingPatient) {
      const updatedPatients = patients.map(p => {
        if (p.id === existingPatient.id) {
          return {
            ...p,
            nextAppointmentDate: aDate,
            nextAppointmentTime: aTime
          };
        }
        return p;
      });
      onUpdatePatients(updatedPatients);
    }

    setShowAddModal(false);

    // Reset fields
    setAPatientName('');
    setAPatientPhone('');
    setADate('');
    setANotes('');
  };

  // Change Appointment status
  const handleChangeStatus = (id: string, newStatus: 'scheduled' | 'attended' | 'missed' | 'cancelled') => {
    const updated = appointments.map(appt => {
      if (appt.id === id) {
        return { ...appt, status: newStatus };
      }
      return appt;
    });
    onUpdateAppointments(updated);

    // If attended and has linked patient, increment completed sessions optionally or handle clinical notes
    const targetAppt = appointments.find(a => a.id === id);
    if (newStatus === 'attended' && targetAppt?.patientId) {
      const ptObj = patients.find(p => p.id === targetAppt.patientId);
      if (ptObj) {
        // Clear next schedule in model since they completed it
        const updatedPatients = patients.map(p => {
          if (p.id === ptObj.id) {
            return {
              ...p,
              nextAppointmentDate: '',
              nextAppointmentTime: ''
            };
          }
          return p;
        });
        onUpdatePatients(updatedPatients);
      }
    }
  };

  // Delete Appt
  const handleDeleteAppointment = (id: string) => {
    if (confirm('هل ترغب في إلغاء وحذف موعد المريض هذا نهائياً؟')) {
      onUpdateAppointments(appointments.filter(a => a.id !== id));
    }
  };

  // Safe autofill fields when selecting patient from suggestions datalist
  const handlePatientNameChange = (val: string) => {
    setAPatientName(val);
    const found = patients.find(p => p.name === val);
    if (found) {
      setAPatientPhone(found.phone);
      setABranch(found.clinicBranch);
    }
  };

  return (
    <div className="space-y-6">
      {/* Control panel header */}
      <div className="bg-white dark:bg-[#1C1C1A] border-2 border-black dark:border-[#E4E3E0] rounded-none p-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-black dark:border-[#E4E3E0] pb-4 mb-4">
          <div>
            <h2 className="text-sm font-black uppercase text-[#141414] dark:text-white">📅 منظم وجدول مواعيد العيادة</h2>
            <p className="text-xs text-zinc-500 mt-1">تنسيق وتنظيم مواعيد حضور المرضى اليومية لتلافي فترات الانتظار الطويلة</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-black text-[#25D366] dark:bg-white dark:text-black border border-black font-black px-4 py-2.5 rounded-none text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer self-start md:self-auto"
          >
            <Plus size={16} />
            حجز وجدولة موعد جديد
          </button>
        </div>

        {/* Tab switcher filter block */}
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={() => setActiveTabDay('all')}
              className={`px-3 py-1.5 rounded-none text-[11px] font-black border transition-colors ${activeTabDay === 'all' ? 'bg-black text-white dark:bg-[#E4E3E0] dark:text-black border-black' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black/30 hover:bg-[#E4E3E0]/30'}`}
            >
              عرض كافة الأجندة ({filteredBranchAppts.length})
            </button>
            <button
              onClick={() => setActiveTabDay('today')}
              className={`px-3 py-1.5 rounded-none text-[11px] font-black border transition-colors ${activeTabDay === 'today' ? 'bg-black text-white dark:bg-[#E4E3E0] dark:text-black border-black' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black/30 hover:bg-[#E4E3E0]/30'}`}
            >
              اليوم ({filteredBranchAppts.filter(a => a.date === todayStr).length})
            </button>
            <button
              onClick={() => setActiveTabDay('tomorrow')}
              className={`px-3 py-1.5 rounded-none text-[11px] font-black border transition-colors ${activeTabDay === 'tomorrow' ? 'bg-black text-white dark:bg-[#E4E3E0] dark:text-black border-black' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black/30 hover:bg-[#E4E3E0]/30'}`}
            >
              غداً ({filteredBranchAppts.filter(a => a.date === tomorrowStr).length})
            </button>
            <button
              onClick={() => setActiveTabDay('week')}
              className={`px-3 py-1.5 rounded-none text-[11px] font-black border transition-colors ${activeTabDay === 'week' ? 'bg-black text-[#25D366] dark:bg-[#E4E3E0] dark:text-black border-black' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black/30'}`}
            >
              مواعيد الأسبوع القريب ({filteredBranchAppts.filter(a => new Date(a.date) >= new Date('2026-05-26') && new Date(a.date) <= new Date('2026-06-05')).length})
            </button>
          </div>
          
          <span className="text-[10px] text-zinc-500 font-extrabold bg-[#E4E3E0]/40 border border-black/40 px-3 py-1.5 rounded-none uppercase">
            العيادة المحددة المفلترة: {selectedBranch === 'all' ? 'جميع العيادات' : selectedBranch === 'branch_1' ? clinicConfig.branch1Name : clinicConfig.branch2Name}
          </span>
        </div>
      </div>

      {/* Main List design layout */}
      {finalFilteredAppts.length === 0 ? (
        <div className="bg-white dark:bg-[#1C1C1A] border-2 border-black text-center py-20 rounded-none">
          <CalendarIcon size={48} className="mx-auto text-zinc-400 mb-2" />
          <p className="text-zinc-500 text-xs font-black">لا يوجد أي مواعيد مجدولة تطابق شروط التصفية المحددة بالخيارات</p>
          <button 
            onClick={() => setShowAddModal(true)} 
            className="text-xs text-black dark:text-[#25D366] font-black hover:underline block mx-auto mt-2"
          >
            اضغط هنا لجدولة أول موعد الآن
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right text-xs">
              <thead>
                <tr className="bg-[#E4E3E0]/50 dark:bg-zinc-900 text-black dark:text-white text-xs font-black border-b border-black">
                  <th className="p-3">اسم المريض المراجع</th>
                  <th className="p-3">رقم الهاتف</th>
                  <th className="p-3">العيادة / الفرع</th>
                  <th className="p-3">التاريخ والميعاد</th>
                  <th className="p-3">سبب وهيئة الزيارة</th>
                  <th className="p-3">الوضعية الحالية</th>
                  <th className="p-3 text-left">تعديل الإجراء أو الحيازة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 dark:divide-[#E4E3E0]/10">
                {finalFilteredAppts.map((appt) => {
                  const patientFile = patients.find(p => p.id === appt.patientId);
                  
                  return (
                    <tr key={appt.id} className="hover:bg-[#E4E3E0]/10 dark:hover:bg-zinc-805 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-none bg-[#E4E3E0] dark:bg-zinc-800 font-black text-xs text-black dark:text-white border border-black flex items-center justify-center font-mono">
                            {appt.patientName.charAt(0)}
                          </div>
                          <div>
                            {appt.patientId ? (
                              <button
                                onClick={() => onSelectPatient(appt.patientId!)}
                                className="font-extrabold text-black dark:text-white hover:text-[#25D366] hover:underline"
                              >
                                {appt.patientName}
                              </button>
                            ) : (
                              <span className="font-extrabold text-black dark:text-[#E4E3E0]">{appt.patientName}</span>
                            )}
                            {patientFile && (
                              <div className="text-[9px] text-teal-600 dark:text-teal-400 font-black mt-0.5">
                                مريض تقويم مفعّل - جلسة رقم {patientFile.completedSessions}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-3 font-mono">{appt.patientPhone}</td>
                      <td className="p-3">
                        <span className="inline-flex items-center gap-1">
                          <Building2 size={12} className="text-zinc-400" />
                          {appt.clinicBranch === 'branch_1' ? clinicConfig.branch1Name : clinicConfig.branch2Name}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="font-black text-black dark:text-white block font-mono">{appt.date}</span>
                        <span className="text-zinc-500 text-[10px] inline-flex items-center gap-0.5 mt-0.5 font-mono">
                          <Clock size={10} />
                          الساعة: {appt.time}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-none font-black text-[10px] border border-black ${
                          appt.type === 'ortho_session' ? 'bg-black text-[#25D366]' :
                          appt.type === 'consultation' ? 'bg-amber-65 text-black border-black' :
                          appt.type === 'fitting' ? 'bg-rose-105 text-white bg-rose-600' :
                          'bg-zinc-100 dark:bg-zinc-900'
                        }`}>
                          {appt.type === 'ortho_session' ? 'جلسة شد تقويم دورية' : 
                           appt.type === 'consultation' ? 'كشف واستشارة' : 
                           appt.type === 'fitting' ? 'تجربة مقاس تعويضات' : 'أخرى'}
                        </span>
                        {appt.notes && <p className="text-[10px] text-zinc-500 mt-1 font-bold">ملاحظة: {appt.notes}</p>}
                      </td>
                      <td className="p-3">
                        <span className={`inline-block px-2 py-0.5 rounded-none text-[9px] font-black border border-black ${
                          appt.status === 'scheduled' ? 'bg-blue-600 text-white' :
                          appt.status === 'attended' ? 'bg-[#25D366] text-black' :
                          appt.status === 'missed' ? 'bg-red-650 text-white bg-red-600' : 'bg-[#E4E3E0]/50 text-black'
                        }`}>
                          {appt.status === 'scheduled' ? 'مجدول وقائم' :
                           appt.status === 'attended' ? 'حضر الزيارة ✓' :
                           appt.status === 'missed' ? 'تغيب عن الموعد ❌' : 'تم الإلغاء'}
                        </span>
                      </td>
                      <td className="p-3 text-left">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {appt.status === 'scheduled' && (
                            <>
                              <button
                                onClick={() => handleChangeStatus(appt.id, 'attended')}
                                className="bg-[#25D366] text-black font-black text-[10px] px-2.5 py-1 border border-black rounded-none cursor-pointer hover:bg-black hover:text-[#25D366] transition-colors"
                              >
                                تأكيد حضور
                              </button>
                              <button
                                onClick={() => handleChangeStatus(appt.id, 'missed')}
                                className="bg-red-650 hover:bg-black hover:text-[#25D366] text-white font-black text-[10px] px-2.5 py-1 border border-black rounded-none transition-colors"
                              >
                                غائب
                              </button>
                            </>
                          )}

                          {appt.status !== 'scheduled' && (
                            <button
                              onClick={() => handleChangeStatus(appt.id, 'scheduled')}
                              className="text-[#25D366] bg-black font-black hover:underline text-[10px] px-2 py-0.5 border border-black rounded-none"
                            >
                              إعادة جدولة
                            </button>
                          )}

                          <button
                            onClick={() => handleDeleteAppointment(appt.id)}
                            className="p-1 px-1.5 text-rose-500 bg-[#E4E3E0]/50 hover:bg-rose-600 hover:text-white border border-black rounded-none transition cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BOOK APPOINTMENT MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-150 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1C1C1A] rounded-none border-2 border-black w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-black dark:border-[#E4E3E0] pb-3">
              <h3 className="font-black text-xs uppercase text-[#141414] dark:text-white">جدولة وتأمين موعد العيادة</h3>
              <button onClick={() => setShowAddModal(false)} className="text-black dark:text-white hover:text-[#25D366] cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddAppointment} className="space-y-3.5 text-right">
              {/* Patient suggestions selection list */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">اسم المريض:</label>
                <input
                  type="text"
                  required
                  placeholder="اكتب الاسم للبحث وتعبئة الهاتف تلقائياً..."
                  list="appt-patients-suggest"
                  value={aPatientName}
                  onChange={(e) => handlePatientNameChange(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold focus:border-[#25D366]"
                />
                <datalist id="appt-patients-suggest">
                  {patients.map(p => (
                    <option key={p.id} value={p.name} />
                  ))}
                </datalist>
              </div>

              {/* Phone number */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">الهاتف المحمول (واتساب):</label>
                <input
                  type="tel"
                  required
                  placeholder="مثال: 01012345678"
                  value={aPatientPhone}
                  onChange={(e) => setAPatientPhone(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold font-mono focus:border-[#25D366]"
                />
              </div>

              {/* Date & clock */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-500 block">تاريخ الزيارة:</label>
                  <input
                     type="date"
                     required
                     value={aDate}
                     onChange={(e) => setADate(e.target.value)}
                     className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-500 block">الساعة والوقت:</label>
                  <input
                     type="time"
                     required
                     value={aTime}
                     onChange={(e) => setATime(e.target.value)}
                     className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold font-mono"
                  />
                </div>
              </div>

              {/* Type segment and branch config */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-500 block">طبيعة الزيارة الكلية:</label>
                  <select
                    value={aType}
                    onChange={(e) => setAType(e.target.value as any)}
                    className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold focus:border-[#25D366]"
                  >
                    <option value="ortho_session">جلسة شد وتنشيط دوري</option>
                    <option value="consultation">كشف واستشارة تقويمية</option>
                    <option value="fitting">تجربة مقاس ونحت تعويضات</option>
                    <option value="general_clean">تنظيف وتهيئه أولية للتركيب</option>
                    <option value="other">أخرى</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-500 block">الفرع / العيادة المجدول فيها:</label>
                  <select
                    value={aBranch}
                    onChange={(e) => setABranch(e.target.value as any)}
                    className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold focus:border-[#25D366]"
                  >
                    <option value="branch_1">{clinicConfig.branch1Name}</option>
                    <option value="branch_2">{clinicConfig.branch2Name}</option>
                  </select>
                </div>
              </div>

              {/* Scheduling comments notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">ملاحظات حجز أو تعديل سلك التقويم:</label>
                <input
                  type="text"
                  placeholder="مثال: يرجى تحضير طقم مقاس رقم ٣ - الشد المطاطي"
                  value={aNotes}
                  onChange={(e) => setANotes(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold focus:border-[#25D366]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-black bg-[#E4E3E0]/75 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black border border-black text-black rounded-none transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-black bg-[#25D366] text-black border border-black hover:bg-black hover:text-[#25D366] rounded-none transition-colors"
                >
                  حجز الموعد وتحديث پرونده ✓
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
