import React from 'react';
import { 
  Users, 
  Calendar as CalendarIcon, 
  Beaker, 
  MessageSquare, 
  Clock, 
  PhoneCall, 
  TrendingUp, 
  Activity,
  AlertCircle,
  Building2,
  CheckCircle2
} from 'lucide-react';
import { Patient, LabOrder, Appointment, ClinicConfig } from '../types';

interface DashboardViewProps {
  patients: Patient[];
  appointments: Appointment[];
  labOrders: LabOrder[];
  clinicConfig: ClinicConfig;
  selectedBranch: 'all' | 'branch_1' | 'branch_2';
  onNavigate: (tab: 'dashboard' | 'patients' | 'lab' | 'appointments' | 'whatsapp' | 'config') => void;
  onSelectPatient: (patientId: string) => void;
}

export default function DashboardView({
  patients,
  appointments,
  labOrders,
  clinicConfig,
  selectedBranch,
  onNavigate,
  onSelectPatient,
}: DashboardViewProps) {
  // Filters based on active branch
  const filteredPatients = patients.filter(p => selectedBranch === 'all' || p.clinicBranch === selectedBranch);
  const filteredAppointments = appointments.filter(a => selectedBranch === 'all' || a.clinicBranch === selectedBranch);
  
  // Active patients
  const activeOrthoCount = filteredPatients.filter(p => p.status === 'active').length;
  
  // Today's appointments (Simulated for 2026-05-26/27 which matches mock dates)
  // Let's filter appointments for today (let's say 2026-05-27 is the target clinic day)
  const todayStr = "2026-05-27";
  const todayAppointments = filteredAppointments.filter(a => a.date === todayStr);
  const scheduledToday = todayAppointments.filter(a => a.status === 'scheduled').length;
  
  // Active lab orders (in progress or pending or ready)
  const activeLabCount = labOrders.filter(o => o.status !== 'delivered').length;
  const readyLabCount = labOrders.filter(o => o.status === 'ready').length;

  // Let's get next appointments
  const upcomingAppointments = filteredAppointments
    .filter(a => a.status === 'scheduled')
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .slice(0, 4);

  // Ready lab orders for notification
  const readyLabOrders = labOrders.filter(o => o.status === 'ready').slice(0, 3);

  // Total investment & payments metric for clinic
  const totalIncome = filteredPatients.reduce((sum, p) => sum + p.paidAmount, 0);
  const totalOutstandings = filteredPatients.reduce((sum, p) => sum + (p.totalCost - p.paidAmount), 0);

  return (
    <div className="space-y-6">
      {/* Clinic Header Banner matching High Density system cards */}
      <div className="bg-white dark:bg-[#1C1C1A] border-2 border-black dark:border-[#E4E3E0] p-6 rounded-none relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-2.5 bg-[#25D366]"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4 pr-3">
          <div>
            <span className="inline-flex items-center gap-1 bg-black text-white dark:bg-[#E4E3E0] dark:text-black px-2.5 py-1 text-[9px] font-black uppercase mb-3 tracking-wider font-mono">
              <Building2 size={12} />
              {selectedBranch === 'all' ? 'جميع العيادات النشطة' : selectedBranch === 'branch_1' ? clinicConfig.branch1Name : clinicConfig.branch2Name}
            </span>
            <h1 className="text-xl md:text-2xl font-black tracking-tight text-[#141414] dark:text-white">أهلاً بك، {clinicConfig.doctorName}</h1>
            <p className="text-[#141414]/80 dark:text-[#E4E3E0]/80 text-xs mt-1 font-semibold">نظام إدارة العيادة الذكي الموجه للتحميل الفوري بدون إنترنت - تابع مواعيد التقويم وتفاصيل المعامل بنقرة واحدة</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onNavigate('appointments')}
              className="bg-black text-white dark:bg-white dark:text-black font-black px-4 py-2 rounded-none text-xs hover:bg-[#25D366] hover:text-black hover:border-[#25D366] border border-transparent transition-colors cursor-pointer"
            >
              جدول المواعيد 📅
            </button>
            <button
              onClick={() => onNavigate('whatsapp')}
              className="bg-[#25D366] text-black font-black px-4 py-2 rounded-none text-xs hover:bg-black hover:text-[#25D366] border border-black dark:border-transparent transition-colors cursor-pointer"
            >
              مراسلة جماعية 📲
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats cards with square corners & monospace weight metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1 */}
        <div className="bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none p-4 relative overflow-hidden flex flex-col justify-between hover:border-[#25D366] transition-colors">
          <div className="absolute -left-2 -top-2 text-[#141414] dark:text-white opacity-5 pointer-events-none">
            <Users size={80} />
          </div>
          <div>
            <div className="flex items-center justify-between text-[#141414]/60 dark:text-[#E4E3E0]/60 mb-2">
              <span className="text-[11px] font-black uppercase">حالات التقويم النشطة</span>
              <Users size={16} className="text-[#141414] dark:text-[#E4E3E0]" />
            </div>
            <div className="text-3xl font-mono font-black tracking-tight text-[#141414] dark:text-white">
              {activeOrthoCount} <span className="text-xs text-[#141414]/60 dark:text-[#E4E3E0]/60 font-semibold font-sans">مرضى</span>
            </div>
          </div>
          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-3 font-semibold flex items-center gap-1">
            <TrendingUp size={12} />
            تتبع جدول الجلسات الشهري المستقر
          </p>
        </div>

        {/* Stat 2 */}
        <div className="bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none p-4 relative overflow-hidden flex flex-col justify-between hover:border-[#25D366] transition-colors">
          <div className="absolute -left-2 -top-2 text-[#141414] dark:text-white opacity-5 pointer-events-none">
            <CalendarIcon size={80} />
          </div>
          <div>
            <div className="flex items-center justify-between text-[#141414]/60 dark:text-[#E4E3E0]/60 mb-2">
              <span className="text-[11px] font-black uppercase">مواعيد الغد (27 مايو)</span>
              <CalendarIcon size={16} className="text-[#141414] dark:text-[#E4E3E0]" />
            </div>
            <div className="text-3xl font-mono font-black tracking-tight text-[#141414] dark:text-white">
              {todayAppointments.length} <span className="text-xs text-[#141414]/60 dark:text-[#E4E3E0]/60 font-semibold font-sans">مواعيد</span>
            </div>
          </div>
          <p className="text-[10px] text-[#25D366] mt-3 font-black flex items-center gap-1">
            <CheckCircle2 size={12} />
            {scheduledToday} مواعيد في انتظار الحضور
          </p>
        </div>

        {/* Stat 3 */}
        <div className="bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none p-4 relative overflow-hidden flex flex-col justify-between hover:border-[#25D366] transition-colors">
          <div className="absolute -left-2 -top-2 text-[#141414] dark:text-white opacity-5 pointer-events-none">
            <Beaker size={80} />
          </div>
          <div>
            <div className="flex items-center justify-between text-[#141414]/60 dark:text-[#E4E3E0]/60 mb-2">
              <span className="text-[11px] font-black uppercase">طلبات المعمل النشطة</span>
              <Beaker size={16} className="text-[#141414] dark:text-[#E4E3E0]" />
            </div>
            <div className="text-3xl font-mono font-black tracking-tight text-[#141414] dark:text-white">
              {activeLabCount} <span className="text-xs text-[#141414]/60 dark:text-[#E4E3E0]/60 font-semibold font-sans">طلب</span>
            </div>
          </div>
          <p className="text-[10px] text-amber-600 dark:text-amber-500 mt-3 font-bold flex items-center gap-1">
            <AlertCircle size={12} />
            {readyLabCount} جاهزة للاستلام والتركيب فوراً
          </p>
        </div>

        {/* Stat 4 */}
        <div className="bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none p-4 relative overflow-hidden flex flex-col justify-between hover:border-[#25D366] transition-colors">
          <div className="absolute -left-2 -top-2 text-[#141414] dark:text-white opacity-5 pointer-events-none">
            <MessageSquare size={80} />
          </div>
          <div>
            <div className="flex items-center justify-between text-[#141414]/60 dark:text-[#E4E3E0]/60 mb-2">
              <span className="text-[11px] font-black uppercase">المدفوعات المحصلة</span>
              <MessageSquare size={16} className="text-[#141414] dark:text-[#E4E3E0]" />
            </div>
            <div className="text-2xl font-mono font-black tracking-tight text-[#141414] dark:text-white">
              {totalIncome.toLocaleString()} <span className="text-xs text-[#141414]/60 dark:text-[#E4E3E0]/60 font-semibold font-sans">ج.م</span>
            </div>
          </div>
          <p className="text-[10px] text-[#141414]/80 dark:text-[#E4E3E0]/85 mt-3">
            مستحقات قيد التحصيل: <span className="font-bold font-mono">{totalOutstandings.toLocaleString()} ج.م</span>
          </p>
        </div>
      </div>

      {/* Main Grid: Today's Schedule & Dental Lab Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Today's Appointments Column (8 cols in desktop) */}
        <div className="bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none p-5 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between border-b border-[#141414]/15 dark:border-[#E4E3E0]/15 pb-3">
            <div>
              <h2 className="text-sm font-black uppercase text-[#141414] dark:text-white">المواعيد القريبة المجدولة اليوم وغداً</h2>
              <p className="text-xs text-zinc-500 mt-0.5">قائمة بأقرب الحضور لمتابعة شد السلك أو المقاسات</p>
            </div>
            <button 
              onClick={() => onNavigate('appointments')}
              className="text-[11px] text-[#141414] hover:underline dark:text-white font-mono font-black cursor-pointer"
            >
              عرض التقويم الكامل ←
            </button>
          </div>

          {upcomingAppointments.length === 0 ? (
            <div className="text-center py-10">
              <CalendarIcon size={40} className="mx-auto text-[#141414]/20 dark:text-[#E4E3E0]/20 mb-2" />
              <p className="text-xs text-zinc-500">لا توجد مواعيد مجدولة قريبة في هذه العيادة حالياً.</p>
            </div>
          ) : (
            <div className="divide-y divide-[#141414]/10 dark:divide-[#E4E3E0]/11">
              {upcomingAppointments.map((appt) => {
                const pat = patients.find(p => p.id === appt.patientId);
                return (
                  <div key={appt.id} className="py-3 flex items-center justify-between group">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 border border-black dark:border-white bg-[#E4E3E0] dark:bg-[#141414] flex items-center justify-center text-xs font-black text-current flex-shrink-0">
                        {appt.patientName.charAt(0)}
                      </div>
                      <div>
                        <button 
                          onClick={() => appt.patientId && onSelectPatient(appt.patientId)}
                          className="font-bold text-[#141414] dark:text-white hover:underline text-xs transition text-right"
                        >
                          {appt.patientName}
                        </button>
                        <div className="flex items-center gap-2 mt-1 flex-wrap font-mono">
                          <span className="text-[10px] text-zinc-500 flex items-center gap-0.5">
                            <Clock size={11} />
                            {appt.time} - {appt.date === todayStr ? 'اليوم' : appt.date}
                          </span>
                          <span className="bg-[#E4E3E0] dark:bg-[#141414] text-[#141414] dark:text-[#E4E3E0] text-[10px] px-2 py-0.5 font-sans font-bold">
                            {appt.type === 'ortho_session' ? 'جلسة تقويم شهري' : 
                             appt.type === 'consultation' ? 'استشارة وفحص' : 
                             appt.type === 'fitting' ? 'تجربة مقاس' : 'أخرى'}
                          </span>
                          {pat && (
                            <span className="border border-black dark:border-white text-xs px-1.5 py-0.2">
                              الجلسة {pat.completedSessions + 1}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          const templateText = `مرحباً يا ${appt.patientName} 🦷\nتذكير بموعدك القادم العيادة غداً ${appt.date} الساعة ${appt.time}.\nمع تحيات الدكتور أحمد خليل.`;
                          const url = `https://wa.me/2${appt.patientPhone}?text=${encodeURIComponent(templateText)}`;
                          window.open(url, '_blank');
                        }}
                        className="p-2 border border-black dark:border-white text-black dark:text-white bg-white dark:bg-[#1C1C1A] hover:bg-[#25D366] hover:text-black hover:border-black cursor-pointer transition-colors"
                        title="إرسال تذكير سريع واتساب"
                      >
                        <PhoneCall size={14} />
                      </button>
                      {appt.patientId && (
                        <button
                          onClick={() => onSelectPatient(appt.patientId!)}
                          className="text-[10px] border border-black dark:border-white bg-[#141414] dark:bg-[#E4E3E0] text-[#E4E3E0] dark:text-[#141414] px-2.5 py-1.5 font-black uppercase hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white cursor-pointer transition-colors"
                        >
                          الملف التجريبي
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Labs Column & Templates summary (5 cols in desktop) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Lab Orders Ready Box */}
          <div className="bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#141414]/15 dark:border-[#E4E3E0]/15 pb-3">
              <div>
                <h2 className="text-xs font-black uppercase text-[#141414] dark:text-white">🔬 جاهز من المعمل للتسليم</h2>
                <p className="text-xs text-zinc-500 mt-0.5">تواصل بالواتساب مع المريض لإبلاغه فوراً بالجاهزية</p>
              </div>
              <button 
                onClick={() => onNavigate('lab')}
                className="text-[11px] font-mono text-current font-black hover:underline cursor-pointer"
              >
                المعامل ←
              </button>
            </div>

            {readyLabOrders.length === 0 ? (
              <div className="text-center py-6 text-zinc-500 text-xs">
                <p className="font-black text-xs text-[#141414] dark:text-white mb-1">كل الحالات قيد العمل 🛠️</p>
                لا توجد تركيبات جاهزة في انتظار الاستلام والتواصل.
              </div>
            ) : (
              <div className="space-y-3">
                {readyLabOrders.map((order) => (
                  <div key={order.id} className="p-3 bg-[#E4E3E0]/60 dark:bg-[#141414]/60 rounded-none relative overflow-hidden group border border-solid border-black dark:border-[#E4E3E0]">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[9px] bg-black text-white dark:bg-[#E4E3E0] dark:text-black px-2 py-0.5 font-bold font-mono">
                          {order.labName.split(' ')[0]}
                        </span>
                        <h4 className="font-bold text-xs text-[#141414] dark:text-white mt-1.5">{order.patientName}</h4>
                        <p className="text-[10px] text-zinc-500">{order.orderType}</p>
                      </div>
                      <button
                        onClick={() => {
                          const text = `مرحباً يا ${order.patientName} 🦷🎉\nنبشرك بأن تركيبتك المخصصةقد وصلت من المعمل وبجودة ممتازة!\nيسعدنا حجز موعد التركيب والمطابقة لك قريباً بالعيادة.🌸`;
                          const foundPatient = patients.find(p => p.name === order.patientName);
                          const phone = foundPatient ? foundPatient.phone : '01000000000';
                          window.open(`https://wa.me/2${phone}?text=${encodeURIComponent(text)}`, '_blank');
                        }}
                        className="text-[10px] font-black text-black bg-[#25D366] hover:bg-black hover:text-[#25D366] px-2.5 py-1.5 border border-black cursor-pointer transition-colors"
                      >
                        📲 أرسل واتساب
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick instructions and security checklist */}
          <div className="bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] p-5 rounded-none">
            <h3 className="font-black text-[#141414] dark:text-white text-xs flex items-center gap-2">
              <AlertCircle size={15} />
              ملاحظة أمان البيانات وصفر تكلفة
            </h3>
            <ul className="text-xs text-[#141414]/80 dark:text-[#E4E3E0]/80 mt-3 space-y-2 list-outside list-disc pl-1 pr-4">
              <li>كل البيانات تُخزن على متصفحك الشخصي فقط (Local Storage). لا داعي للقلق بشأن تسرب ملفات المرضى.</li>
              <li>عند إرسال واتساب، يتم إنشاء رابط مباشر مجاني يطلق تطبيق WhatsApp Web بدون الحاجة لأي اشتراك مدفوع أو سيرفر وسيط.</li>
              <li>يرجى الحرص على عمل **تصدير لملف النسخة الاحتياطية (JSON)** من صفحة الإعدادات دورياً لحفظ ملفاتك في مكان آمن على جهاز الكمبيوتر الخاص بك.</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}
