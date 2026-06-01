import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar as CalendarIcon, 
  Beaker, 
  MessageSquare, 
  Settings, 
  Sun, 
  Moon, 
  Building2, 
  Search, 
  User, 
  Activity,
  ChevronLeft,
  BellRing,
  HelpCircle,
  Menu,
  X
} from 'lucide-react';

// Types
import { Patient, LabOrder, Appointment, MessageTemplate, ClinicConfig } from './types';

// Initial Mock Data fallbacks
import { 
  INITIAL_CLINIC_CONFIG, 
  INITIAL_PATIENTS, 
  INITIAL_LAB_ORDERS, 
  INITIAL_APPOINTMENTS, 
  INITIAL_TEMPLATES 
} from './initialData';

// View Components
import DashboardView from './components/DashboardView';
import PatientsView from './components/PatientsView';
import LabOrdersView from './components/LabOrdersView';
import AppointmentsView from './components/AppointmentsView';
import WhatsAppHubView from './components/WhatsAppHubView';
import AppSettingsView from './components/AppSettingsView';
import ErrorBoundary from './components/ErrorBoundary';
import UpdateNotification from './components/UpdateNotification';

export default function App() {
  // 1. Core State Hooks with encrypted store persistence
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [labOrders, setLabOrders] = useState<LabOrder[]>(INITIAL_LAB_ORDERS);
  const [templates, setTemplates] = useState<MessageTemplate[]>(INITIAL_TEMPLATES);
  const [clinicConfig, setClinicConfig] = useState<ClinicConfig>(INITIAL_CLINIC_CONFIG);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  const [activeTab, setActiveTab] = useState<'dashboard' | 'patients' | 'lab' | 'appointments' | 'whatsapp' | 'config'>(() => {
    const hash = window.location.hash.replace('#', '');
    return ['dashboard', 'patients', 'lab', 'appointments', 'whatsapp', 'config'].includes(hash) 
      ? (hash as any) 
      : 'dashboard';
  });

  // Clinic Branch active selector ('all', 'branch_1', 'branch_2')
  const [selectedBranch, setSelectedBranch] = useState<'all' | 'branch_1' | 'branch_2'>('all');

  // Search query state for the header bar
  const [headerSearch, setHeaderSearch] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string | undefined>(undefined);

  // Mobile menu open trigger
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Sync state data to encrypted store upon changes
  useEffect(() => {
    window.electronAPI?.storeSet('ortho_patients', JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    window.electronAPI?.storeSet('ortho_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    window.electronAPI?.storeSet('ortho_lab_orders', JSON.stringify(labOrders));
  }, [labOrders]);

  useEffect(() => {
    window.electronAPI?.storeSet('ortho_templates', JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    window.electronAPI?.storeSet('ortho_clinic_config', JSON.stringify(clinicConfig));
  }, [clinicConfig]);

  useEffect(() => {
    window.electronAPI?.storeSet('ortho_theme', theme);
    const rootEl = document.documentElement;
    if (theme === 'dark') {
      rootEl.classList.add('dark');
    } else {
      rootEl.classList.remove('dark');
    }
  }, [theme]);

  // Load persisted data from encrypted store on mount
  useEffect(() => {
    window.electronAPI?.storeGetAll().then((data) => {
      if (data.ortho_patients) setPatients(JSON.parse(data.ortho_patients));
      if (data.ortho_appointments) setAppointments(JSON.parse(data.ortho_appointments));
      if (data.ortho_lab_orders) setLabOrders(JSON.parse(data.ortho_lab_orders));
      if (data.ortho_templates) setTemplates(JSON.parse(data.ortho_templates));
      if (data.ortho_clinic_config) setClinicConfig(JSON.parse(data.ortho_clinic_config));
      if (data.ortho_theme) setTheme(data.ortho_theme as 'light' | 'dark');
    });
  }, []);

  // Sync hash routing
  useEffect(() => {
    window.location.hash = activeTab;
  }, [activeTab]);

  // Handle systemic backup import
  const handleImportFullBackup = (data: {
    clinicConfig: ClinicConfig;
    patients: Patient[];
    appointments: Appointment[];
    labOrders: LabOrder[];
    templates: MessageTemplate[];
  }) => {
    const isValid =
      data &&
      data.clinicConfig &&
      typeof data.clinicConfig.doctorName === 'string' &&
      typeof data.clinicConfig.branch1Name === 'string' &&
      typeof data.clinicConfig.branch2Name === 'string' &&
      Array.isArray(data.patients) &&
      data.patients.every(
        (p: Patient) =>
          typeof p.id === 'string' &&
          typeof p.name === 'string' &&
          typeof p.phone === 'string' &&
          typeof p.status === 'string'
      ) &&
      Array.isArray(data.appointments) &&
      Array.isArray(data.labOrders) &&
      Array.isArray(data.templates);

    if (!isValid) {
      alert('ملف النسخة الاحتياطية غير صالح أو تالف. يرجى استخدام ملف JSON صحيح.');
      return;
    }

    setClinicConfig(data.clinicConfig);
    setPatients(data.patients);
    setAppointments(data.appointments);
    setLabOrders(data.labOrders);
    setTemplates(data.templates);
  };

  // Reset System Defaults
  const handleResetSystemDefault = () => {
    localStorage.clear();
    window.electronAPI?.storeSetAll({
      ortho_patients: '',
      ortho_appointments: '',
      ortho_lab_orders: '',
      ortho_templates: '',
      ortho_clinic_config: '',
      ortho_theme: '',
    }).then(() => {
      setPatients(INITIAL_PATIENTS);
      setAppointments(INITIAL_APPOINTMENTS);
      setLabOrders(INITIAL_LAB_ORDERS);
      setTemplates(INITIAL_TEMPLATES);
      setClinicConfig(INITIAL_CLINIC_CONFIG);
    });
  };

  // Switch navigation tabs smoothly
  const handleNavigate = (tab: 'dashboard' | 'patients' | 'lab' | 'appointments' | 'whatsapp' | 'config') => {
    setActiveTab(tab);
    setSelectedPatientId(undefined);
    setIsMobileMenuOpen(false);
  };

  // Search Results preview filter for header search bar
  const searchResults = headerSearch === '' ? [] : patients.filter(p => 
    p.name.toLowerCase().includes(headerSearch.toLowerCase()) || 
    p.phone.includes(headerSearch)
  );

  return (
    <div className={`min-h-screen font-sans antialiased text-[#141414] dark:text-[#E4E3E0] flex transition-colors duration-150 bg-[#E4E3E0] dark:bg-[#141414]`}>
      
      {/* 1. LEFT SIDEBAR PANEL (DESKTOP MODE) */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#E4E3E0] dark:bg-[#141414] border-l border-[#141414] dark:border-[#E4E3E0] relative shrink-0">
        <div className="p-6 border-b border-[#141414] dark:border-[#E4E3E0] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 border border-[#141414] dark:border-[#E4E3E0] bg-[#25D366] text-black flex items-center justify-center font-black text-xs shadow-none">
              🦷
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tighter uppercase text-[#141414] dark:text-white">نظام العيادة الذكي</h1>
              <p className="text-[9px] opacity-70 mt-0.5 uppercase font-mono">أورثولاب • v1.0.4</p>
            </div>
          </div>
        </div>

        {/* Tab navigation links list */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          <div className="px-3 py-1.5 bg-[#141414] dark:bg-[#E4E3E0] text-[#E4E3E0] dark:text-[#141414] text-[9px] font-black uppercase mb-3 tracking-wider mono">
            أقسام لوحة التحكم
          </div>

          <button
            onClick={() => handleNavigate('dashboard')}
            className={`w-full flex items-center justify-between px-3 py-2 text-xs font-bold transition-all border cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-[#141414] dark:bg-[#E4E3E0] text-[#E4E3E0] dark:text-[#141414] border-[#141414] dark:border-[#E4E3E0]'
                : 'bg-transparent border-transparent text-[#141414]/80 dark:text-[#E4E3E0]/80 hover:bg-[#141414] hover:text-[#E4E3E0] dark:hover:bg-[#E4E3E0] dark:hover:text-[#141414]'
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="text-sm">📊</span>
              لوحة التحكم الإحصائية
            </span>
          </button>

          <button
            onClick={() => handleNavigate('patients')}
            className={`w-full flex items-center justify-between px-3 py-2 text-xs font-bold transition-all border cursor-pointer ${
              activeTab === 'patients'
                ? 'bg-[#141414] dark:bg-[#E4E3E0] text-[#E4E3E0] dark:text-[#141414] border-[#141414] dark:border-[#E4E3E0]'
                : 'bg-transparent border-transparent text-[#141414]/80 dark:text-[#E4E3E0]/80 hover:bg-[#141414] hover:text-[#E4E3E0] dark:hover:bg-[#E4E3E0] dark:hover:text-[#141414]'
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="text-sm">👥</span>
              سجلات حالات التقويم
            </span>
            <span className={`text-[10px] font-mono font-black border border-current px-1.5 py-0.2 ${activeTab === 'patients' ? 'bg-transparent' : ''}`}>
              {patients.filter(p => p.status === 'active').length}
            </span>
          </button>

          <button
            onClick={() => handleNavigate('lab')}
            className={`w-full flex items-center justify-between px-3 py-2 text-xs font-bold transition-all border cursor-pointer ${
              activeTab === 'lab'
                ? 'bg-[#141414] dark:bg-[#E4E3E0] text-[#E4E3E0] dark:text-[#141414] border-[#141414] dark:border-[#E4E3E0]'
                : 'bg-transparent border-transparent text-[#141414]/80 dark:text-[#E4E3E0]/80 hover:bg-[#141414] hover:text-[#E4E3E0] dark:hover:bg-[#E4E3E0] dark:hover:text-[#141414]'
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="text-sm">🔬</span>
              طلبات وتوريد المعامل
            </span>
            <span className="text-[10px] font-mono border border-current px-1.5 py-0.2 bg-[#25D366]/10 text-[#25D366] font-bold">
              {labOrders.filter(o => o.status !== 'delivered').length}
            </span>
          </button>

          <button
            onClick={() => handleNavigate('appointments')}
            className={`w-full flex items-center justify-between px-3 py-2 text-xs font-bold transition-all border cursor-pointer ${
              activeTab === 'appointments'
                ? 'bg-[#141414] dark:bg-[#E4E3E0] text-[#E4E3E0] dark:text-[#141414] border-[#141414] dark:border-[#E4E3E0]'
                : 'bg-transparent border-transparent text-[#141414]/80 dark:text-[#E4E3E0]/80 hover:bg-[#141414] hover:text-[#E4E3E0] dark:hover:bg-[#E4E3E0] dark:hover:text-[#141414]'
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="text-sm">📅</span>
              جدول المواعيد والأجندة
            </span>
            <span className={`text-[10px] font-mono font-black border border-current px-1.5 py-0.2 select-none`}>
              {appointments.filter(a => a.status === 'scheduled').length}
            </span>
          </button>

          <button
            onClick={() => handleNavigate('whatsapp')}
            className={`w-full flex items-center justify-between px-3 py-2 text-xs font-bold transition-all border cursor-pointer ${
              activeTab === 'whatsapp'
                ? 'bg-[#141414] dark:bg-[#E4E3E0] text-[#E4E3E0] dark:text-[#141414] border-[#141414] dark:border-[#E4E3E0]'
                : 'bg-transparent border-transparent text-[#141414]/80 dark:text-[#E4E3E0]/80 hover:bg-[#141414] hover:text-[#E4E3E0] dark:hover:bg-[#E4E3E0] dark:hover:text-[#141414]'
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="text-sm">📲</span>
              مركز مراسلة الواتساب
            </span>
            <span className="bg-[#25D366] text-black text-[9px] px-1.5 py-0.2 font-black select-none">مباشر</span>
          </button>

          <button
            onClick={() => handleNavigate('config')}
            className={`w-full flex items-center justify-between px-3 py-2 text-xs font-bold transition-all border cursor-pointer ${
              activeTab === 'config'
                ? 'bg-[#141414] dark:bg-[#E4E3E0] text-[#E4E3E0] dark:text-[#141414] border-[#141414] dark:border-[#E4E3E0]'
                : 'bg-transparent border-transparent text-[#141414]/80 dark:text-[#E4E3E0]/80 hover:bg-[#141414] hover:text-[#E4E3E0] dark:hover:bg-[#E4E3E0] dark:hover:text-[#141414]'
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="text-sm">⚙️</span>
              إعدادات وبكاب العيادة
            </span>
          </button>
        </nav>

        {/* Clinical tag footer matching High Density block spec */}
        <div className="p-6 border-t border-[#141414] dark:border-[#E4E3E0] bg-white/10 space-y-3">
          <div className="flex items-center gap-2 mb-1.5 font-bold">
            <div className="w-2.5 h-2.5 rounded-full bg-[#25D366] animate-pulse"></div>
            <span className="text-[10px] font-black tracking-tight uppercase mono">سيرفر العيادة: متصل محلياً</span>
          </div>
          <div className="text-right">
            <span className="block text-xs font-black text-[#141414] dark:text-white uppercase">{clinicConfig.doctorName}</span>
            <span className="text-[9px] opacity-70 block mt-0.5 font-bold">معالج وأخصائي تقويم أسنان</span>
          </div>
          <button
            onClick={() => handleNavigate('config')}
            className="w-full text-center border border-[#141414] dark:border-[#E4E3E0] py-2 text-[9px] font-black uppercase text-[#141414] dark:text-[#E4E3E0] bg-white dark:bg-transparent hover:bg-[#141414] hover:text-[#E4E3E0] dark:hover:bg-[#E4E3E0] dark:hover:text-[#141414] custom-transition cursor-pointer"
          >
            نسخة احتياطية JSON
          </button>
        </div>
      </aside>

      {/* MOBILE MENUS / DRAWER */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-100 lg:hidden bg-black/70 backdrop-blur-xs flex">
          <div className="w-64 bg-[#E4E3E0] dark:bg-[#141414] text-[#141414] dark:text-white p-6 flex flex-col justify-between border-l border-black dark:border-white">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#141414] dark:border-[#E4E3E0]">
                <span className="font-black text-sm uppercase">أورثولاب كير 🦷</span>
                <button onClick={() => setIsMobileMenuOpen(false)} className="text-current">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-1">
                <button onClick={() => handleNavigate('dashboard')} className="w-full text-right p-2.5 hover:bg-[#141414] hover:text-white dark:hover:bg-white dark:hover:text-[#141414] block text-xs font-black">📊 لوحة التحكم</button>
                <button onClick={() => handleNavigate('patients')} className="w-full text-right p-2.5 hover:bg-[#141414] hover:text-white dark:hover:bg-white dark:hover:text-[#141414] block text-xs font-black">👥 مرضى التقويم</button>
                <button onClick={() => handleNavigate('lab')} className="w-full text-right p-2.5 hover:bg-[#141414] hover:text-white dark:hover:bg-white dark:hover:text-[#141414] block text-xs font-black">🔬 طلبات المعامل</button>
                <button onClick={() => handleNavigate('appointments')} className="w-full text-right p-2.5 hover:bg-[#141414] hover:text-white dark:hover:bg-white dark:hover:text-[#141414] block text-xs font-black">📅 المواعيد والأجندة</button>
                <button onClick={() => handleNavigate('whatsapp')} className="w-full text-right p-2.5 hover:bg-[#141414] hover:text-white dark:hover:bg-white dark:hover:text-[#141414] block text-xs font-black">📲 مركز واتساب</button>
                <button onClick={() => handleNavigate('config')} className="w-full text-right p-2.5 hover:bg-[#141414] hover:text-white dark:hover:bg-white dark:hover:text-[#141414] block text-xs font-black">⚙️ الإعدادات والبكاب</button>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 text-center font-mono uppercase">أوفلاين بالكامل عيادة أحمد</p>
          </div>
          <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)}></div>
        </div>
      )}

      {/* 2. CORE WORKSPACE AREA WITH HEADER */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* TOP BAR / NAVIGATION HEADER */}
        <header className="sticky top-0 z-30 bg-[#E4E3E0] dark:bg-[#141414] border-b border-[#141414] dark:border-[#E4E3E0] h-16 flex items-center justify-between px-6">
          
          <div className="flex items-center gap-4">
            {/* Burger toggle for mobile */}
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-current hover:bg-[#141414]/10 rounded-none border border-[#141414] dark:border-[#E4E3E0]"
            >
              <Menu size={20} />
            </button>

            {/* Quick search input suggestion trigger widget */}
            <div className="relative max-w-xs sm:max-w-sm hidden sm:block">
              <span className="absolute right-3 top-2.5 text-current opacity-70">
                <Search size={14} />
              </span>
              <input
                type="text"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="ابحث سريعاً عن ملف أي مريض..."
                className="w-48 md:w-64 bg-white dark:bg-[#1C1C1A] border border-[#141414] dark:border-[#E4E3E0] text-xs rounded-none pr-9 pl-3 py-2 focus:w-80 custom-transition outline-hidden text-[#141414] dark:text-white placeholder-[#8c8b88]"
              />

              {/* Suggestions floating card */}
              {searchResults.length > 0 && (
                <div className="absolute right-0 top-11 w-72 bg-white dark:bg-[#1C1C1A] border-2 border-[#141414] dark:border-[#E4E3E0] rounded-none shadow-none p-1 z-50 divide-y divide-[#141414] dark:divide-[#E4E3E0]">
                  {searchResults.map((pat) => (
                    <button
                      key={pat.id}
                      onClick={() => {
                        setSelectedPatientId(pat.id);
                        setActiveTab('patients');
                        setHeaderSearch('');
                      }}
                      className="w-full text-right p-2.5 hover:bg-[#141414] hover:text-[#E4E3E0] dark:hover:bg-[#E4E3E0] dark:hover:text-[#141414] custom-transition text-xs block"
                    >
                      <span className="font-bold block text-current">{pat.name}</span>
                      <span className="text-[10px] opacity-80 block mt-0.5 font-mono">رقم الهاتف: {pat.phone} • {pat.clinicBranch === 'branch_1' ? 'العيادة الأولى' : 'العيادة الثانية'}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* High Density metadata block */}
            <div className="hidden xl:flex gap-6 font-mono text-xs text-[#141414]/85 dark:text-[#E4E3E0]/85 mr-4">
              <div className="flex flex-col border-r border-[#141414] dark:border-[#E4E3E0] pr-4">
                <span className="text-[9px] uppercase opacity-60 font-black">تاريخ الجلسات</span>
                <span className="text-xs font-bold mono">2026.05.27</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] uppercase opacity-60 font-black">حزمة الأمان والخصوصية</span>
                <span className="text-xs font-bold text-emerald-600 dark:text-[#25D366] flex items-center gap-1">🔒 تشفير محلي تام 100%</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* CLINIC SWITCH TOGGLER dropdown */}
            <div className="flex bg-white dark:bg-[#1C1C1A] border border-[#141414] dark:border-[#E4E3E0] p-0.5 items-center text-xs">
              <button
                onClick={() => setSelectedBranch('all')}
                className={`px-3 py-1 font-black custom-transition cursor-pointer rounded-none text-[11px] ${selectedBranch === 'all' ? 'bg-[#141414] text-white dark:bg-[#E4E3E0] dark:text-[#141414]' : 'text-current opacity-70 hover:opacity-100'}`}
              >
                الكل
              </button>
              <button
                onClick={() => setSelectedBranch('branch_1')}
                className={`px-3 py-1 font-black custom-transition cursor-pointer rounded-none text-[11px] ${selectedBranch === 'branch_1' ? 'bg-[#141414] text-white dark:bg-[#E4E3E0] dark:text-[#141414]' : 'text-current opacity-70 hover:opacity-100'}`}
              >
                الرئيسية
              </button>
              <button
                onClick={() => setSelectedBranch('branch_2')}
                className={`px-3 py-1 font-black custom-transition cursor-pointer rounded-none text-[11px] ${selectedBranch === 'branch_2' ? 'bg-[#141414] text-white dark:bg-[#E4E3E0] dark:text-[#141414]' : 'text-current opacity-70 hover:opacity-100'}`}
              >
                الفرعية
              </button>
            </div>

            {/* Dark Mode toggle switcher */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 border border-[#141414] dark:border-[#E4E3E0] hover:bg-[#141414] hover:text-[#E4E3E0] dark:hover:bg-[#E4E3E0] dark:hover:text-[#141414] bg-white dark:bg-[#1C1C1A] text-current custom-transition cursor-pointer"
              title="تغيير المظهر البصري لليلي/النهاري"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>

        </header>

        {/* CORE CONTAINER VIEWS COMPONENT RENDERING WORKSPACE */}
        <ErrorBoundary><main className="flex-1 p-6 space-y-6 overflow-y-auto max-w-[1600px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              patients={patients}
              appointments={appointments}
              labOrders={labOrders}
              clinicConfig={clinicConfig}
              selectedBranch={selectedBranch}
              onNavigate={handleNavigate}
              onSelectPatient={(id) => {
                setSelectedPatientId(id);
                setActiveTab('patients');
              }}
            />
          )}

          {activeTab === 'patients' && (
            <PatientsView
              patients={patients}
              selectedBranch={selectedBranch}
              clinicConfig={clinicConfig}
              onUpdatePatients={setPatients}
              selectedPatientId={selectedPatientId}
              onClearSelectedPatient={() => setSelectedPatientId(undefined)}
              onSelectPatient={setSelectedPatientId}
            />
          )}

          {activeTab === 'lab' && (
            <LabOrdersView
              labOrders={labOrders}
              patients={patients}
              onUpdateLabOrders={setLabOrders}
            />
          )}

          {activeTab === 'appointments' && (
            <AppointmentsView
              appointments={appointments}
              patients={patients}
              selectedBranch={selectedBranch}
              clinicConfig={clinicConfig}
              onUpdateAppointments={setAppointments}
              onUpdatePatients={setPatients}
              onSelectPatient={(id) => {
                setSelectedPatientId(id);
                setActiveTab('patients');
              }}
            />
          )}

          {activeTab === 'whatsapp' && (
            <WhatsAppHubView
              templates={templates}
              patients={patients}
              clinicConfig={clinicConfig}
              onUpdateTemplates={setTemplates}
            />
          )}

          {activeTab === 'config' && (
            <AppSettingsView
              clinicConfig={clinicConfig}
              patients={patients}
              appointments={appointments}
              labOrders={labOrders}
              templates={templates}
              onUpdateClinicConfig={setClinicConfig}
              onImportFullBackup={handleImportFullBackup}
              onResetSystemDefault={handleResetSystemDefault}
            />
          )}
        </main></ErrorBoundary>

      </div>

      <UpdateNotification />

    </div>
  );
}
