import React, { useState } from 'react';
import { 
  Building2, 
  Download, 
  Upload, 
  RefreshCw, 
  Check, 
  FileText, 
  TrendingUp, 
  Sliders, 
  Heart,
  User,
  Activity,
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';
import { ClinicConfig, Patient, Appointment, LabOrder, MessageTemplate } from '../types';

interface AppSettingsViewProps {
  clinicConfig: ClinicConfig;
  patients: Patient[];
  appointments: Appointment[];
  labOrders: LabOrder[];
  templates: MessageTemplate[];
  onUpdateClinicConfig: (updated: ClinicConfig) => void;
  onImportFullBackup: (data: {
    clinicConfig: ClinicConfig;
    patients: Patient[];
    appointments: Appointment[];
    labOrders: LabOrder[];
    templates: MessageTemplate[];
  }) => void;
  onResetSystemDefault: () => void;
}

export default function AppSettingsView({
  clinicConfig,
  patients,
  appointments,
  labOrders,
  templates,
  onUpdateClinicConfig,
  onImportFullBackup,
  onResetSystemDefault
}: AppSettingsViewProps) {
  // Local state for configuration edits
  const [docName, setDocName] = useState(clinicConfig.doctorName);
  const [b1Name, setB1Name] = useState(clinicConfig.branch1Name);
  const [b2Name, setB2Name] = useState(clinicConfig.branch2Name);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Update logic
  const handleSaveConfigs = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim() || !b1Name.trim() || !b2Name.trim()) return;

    onUpdateClinicConfig({
      doctorName: docName,
      branch1Name: b1Name,
      branch2Name: b2Name
    });

    setUpdateSuccess(true);
    setTimeout(() => setUpdateSuccess(false), 3000);
  };

  // Full backup JSON export
  const handleExportBackup = () => {
    const backupObj = {
      exportedAt: new Date().toISOString(),
      clinicConfig,
      patients,
      appointments,
      labOrders,
      templates
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupObj, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `ortho_clinic_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Full backup JSON import
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileReader = new FileReader();
    fileReader.onload = (event) => {
      try {
        const parsedData = JSON.parse(event.target?.result as string);
        
        // Validate keys briefly
        if (parsedData.patients && parsedData.clinicConfig && parsedData.appointments && parsedData.labOrders) {
          onImportFullBackup({
            clinicConfig: parsedData.clinicConfig,
            patients: parsedData.patients,
            appointments: parsedData.appointments,
            labOrders: parsedData.labOrders,
            templates: parsedData.templates || templates
          });
          
          setDocName(parsedData.clinicConfig.doctorName);
          setB1Name(parsedData.clinicConfig.branch1Name);
          setB2Name(parsedData.clinicConfig.branch2Name);

          alert('🎉 تم استيراد واسترجاع كامل ملف النسخة الاحتياطية بنجاح بنسبة 100%!');
        } else {
          setErrorMessage('خطأ: صيغة هذا الملف غير متوافقة ولا تحتوي على بيانات العيادة الصحيحة.');
        }
      } catch (err) {
        setErrorMessage('فشل في معالجة الملف، يرجى التأكد أنه ملف بكاب بصيغة JSON صحيح ومصدره العيادة.');
      }
    };
    fileReader.readAsText(file);
  };

  // Download patient ledger as Excel-compatible CSV text file
  const handleExportPatientsExcel = () => {
    // Columns header
    const headers = [
      "الاسم بالكامل", 
      "رقم الهاتف", 
      "العيادة/الفرع", 
      "تاريخ البدء", 
      "الجلسات الفعلية", 
      "إجمالي عدد الجلسات", 
      "التكلفة الكلية (ج.م)", 
      "المسدد (ج.م)", 
      "المتبقي (ج.م)", 
      "الحالة"
    ];

    const rows = patients.map(p => [
      p.name,
      p.phone,
      p.clinicBranch === 'branch_1' ? clinicConfig.branch1Name : clinicConfig.branch2Name,
      p.startDate,
      p.completedSessions,
      p.totalSessions,
      p.totalCost,
      p.paidAmount,
      p.totalCost - p.paidAmount,
      p.status === 'active' ? 'نشط' : p.status === 'pending' ? 'غياب' : 'مكتمل'
    ]);

    // Construct CSV String
    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `مرضى_التقويم_المالية_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Reset System default handler
  const handleResetSystem = () => {
    if (confirm('تنبيه هام جداً: هل أنت متأكد من رغبتك في حذف كافة الملفات والبيانات وتصفير النظام والعودة للتسجيلات التجريبية الأولى؟ سلك الإجراء يمسح بياناتك الحالية.')) {
      onResetSystemDefault();
      alert('تم إعادة تهيئة نظام العيادة للقيم التأسيسية.');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Column 1: Config settings (7 cols) */}
        <form onSubmit={handleSaveConfigs} className="lg:col-span-7 bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none p-6 space-y-4">
          <div className="border-b border-black dark:border-[#E4E3E0]/20 pb-4 mb-4">
            <h3 className="font-black text-sm uppercase text-[#141414] dark:text-white">⚙️ إعدادات الطبيب والعيادات الفروع</h3>
            <p className="text-xs text-zinc-500 mt-0.5">تخصيص اسم الطبيب والمسميات الخاصة بالفروع والعيادات المتاحة بالنظام</p>
          </div>

          <div className="space-y-4 text-right">
            {/* Doc name */}
            <div className="space-y-1">
              <label className="text-xs font-black text-[#141414]/70 dark:text-[#E4E3E0]/70 block">اسم طبيب أو أخصائي التقويم المعالج:</label>
              <div className="relative">
                <span className="absolute right-3 top-3 text-black dark:text-white opacity-70">
                  <User size={14} />
                </span>
                <input
                  type="text"
                  required
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  className="w-full bg-white dark:bg-[#141414] border border-black dark:border-[#E4E3E0] rounded-none pr-10 pl-4 py-2 text-xs text-current outline-hidden font-bold focus:border-[#25D366]"
                />
              </div>
            </div>

            {/* Branch name 1 */}
            <div className="space-y-1">
              <label className="text-xs font-black text-[#141414]/70 dark:text-[#E4E3E0]/70 block">علامة فرع العيادة الأولى (الرئيسية):</label>
              <div className="relative">
                <span className="absolute right-3 top-3 text-black dark:text-white opacity-70">
                  <Building2 size={14} />
                </span>
                <input
                  type="text"
                  required
                  value={b1Name}
                  onChange={(e) => setB1Name(e.target.value)}
                  className="w-full bg-white dark:bg-[#141414] border border-black dark:border-[#E4E3E0] rounded-none pr-10 pl-4 py-2 text-xs text-current outline-hidden font-bold focus:border-[#25D366]"
                />
              </div>
            </div>

            {/* Branch name 2 */}
            <div className="space-y-1">
              <label className="text-xs font-black text-[#141414]/70 dark:text-[#E4E3E0]/70 block">علامة فرع العيادة الثانية (الفرعية):</label>
              <div className="relative">
                <span className="absolute right-3 top-3 text-black dark:text-white opacity-70">
                  <Building2 size={14} />
                </span>
                <input
                  type="text"
                  required
                  value={b2Name}
                  onChange={(e) => setB2Name(e.target.value)}
                  className="w-full bg-white dark:bg-[#141414] border border-black dark:border-[#E4E3E0] rounded-none pr-10 pl-4 py-2 text-xs text-[#141414] dark:text-white outline-hidden font-bold focus:border-[#25D366]"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                type="submit"
                className="bg-black text-white dark:bg-white dark:text-black font-black px-5 py-2.5 rounded-none text-xs flex items-center gap-1.5 custom-transition active:scale-95 cursor-pointer uppercase hover:bg-[#25D366] hover:text-black hover:border-black border border-black dark:border-white transition-colors"
              >
                <Sliders size={14} />
                حفظ التعديلات الحالية
              </button>

              {updateSuccess && (
                <span className="text-xs text-emerald-600 dark:text-[#25D366] font-black flex items-center gap-1">
                  <Check size={14} />
                  تم الحفظ والتحيث بنجاح!
                </span>
              )}
            </div>
          </div>
        </form>

        {/* Column 2: Portability backups and excel generation (5 cols) */}
        <div className="lg:col-span-12 xl:col-span-5 bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none p-6 space-y-6">
          <div className="space-y-4">
            <div className="border-b border-black dark:border-[#E4E3E0]/20 pb-4">
              <h3 className="font-black text-sm uppercase text-[#141414] dark:text-white">🗄️ أداة النسخ الاحتياطي التام والبيانات</h3>
              <p className="text-xs text-[#141414]/70 dark:text-[#E4E3E0]/70 mt-1">حفظ وحماية كافة ملفات المرضى، الأقساط، وصور التقويم بملف خارجي آمن</p>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-100/10 border border-red-500 rounded-none text-xs text-red-600 flex items-center gap-2">
                <AlertTriangle size={14} />
                {errorMessage}
              </div>
            )}

            <div className="space-y-3">
              {/* Back Export */}
              <button
                onClick={handleExportBackup}
                className="w-full bg-[#E4E3E0]/30 border border-black dark:border-[#E4E3E0] hover:bg-black hover:text-[#25D366] dark:hover:bg-white dark:hover:text-black p-4 rounded-none text-xs font-black flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-none border border-black dark:border-white/30 bg-white/10 flex items-center justify-center">
                    <Download size={14} />
                  </div>
                  <div className="text-right">
                    <span className="block font-black text-xs">تصدير وحفظ النسخة الاحتياطية (JSON)</span>
                    <span className="text-[10px] text-zinc-500 block mt-0.5">تحميل ملف بكاب فوري يضمن كل تفاصيل الحالات</span>
                  </div>
                </div>
                <span className="font-mono text-[10px] font-black uppercase">تحميل الملف ↓</span>
              </button>

              {/* Upload Import Button */}
              <div className="relative">
                <input
                  type="file"
                  id="backup-importer-file"
                  accept=".json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
                <label
                  htmlFor="backup-importer-file"
                  className="w-full bg-[#E4E3E0]/30 border border-black dark:border-[#E4E3E0] hover:bg-black hover:text-[#25D366] dark:hover:bg-white dark:hover:text-black p-4 rounded-none text-xs font-black flex items-center justify-between transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-none border border-black dark:border-white/30 bg-white/10 flex items-center justify-center">
                      <Upload size={14} />
                    </div>
                    <div className="text-right">
                      <span className="block font-black text-xs">استرجاع واستيراد نسخة احتياطية (JSON)</span>
                      <span className="text-[10px] text-zinc-500 block mt-0.5">اختر ملف بكاب سابق لاستعادة كل ملفات العيادة فوراً</span>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] font-black uppercase">تحديد ملف ↑</span>
                </label>
              </div>

              {/* Export Excel sheet */}
              <button
                onClick={handleExportPatientsExcel}
                className="w-full bg-[#E4E3E0]/30 border border-black dark:border-[#E4E3E0] hover:bg-black hover:text-[#25D366] dark:hover:bg-white dark:hover:text-black p-4 rounded-none text-xs font-black flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-none border border-black dark:border-white/30 bg-white/10 flex items-center justify-center">
                    <FileSpreadsheet size={14} />
                  </div>
                  <div className="text-right">
                    <span className="block font-black text-xs">تحميل قائمة المرضى وجدول الحسابات (Excel)</span>
                    <span className="text-[10px] text-zinc-500 block mt-0.5">ملف CSV متناسق يفتح على الإكسل بكل فواتير وعقود المرضى</span>
                  </div>
                </div>
                <span className="font-mono text-[10px] font-black uppercase">استخراج Excel ↓</span>
              </button>
            </div>
          </div>

          {/* Dangerous system reset action */}
          <div className="p-4 bg-red-100/10 border border-red-500/20 rounded-none space-y-2">
            <span className="text-xs font-black text-rose-600 block uppercase">⚠️ إعادة تهيئة ومسح النظام:</span>
            <p className="text-[11px] text-zinc-500">لقيم تجريبية وتصفير كافة جداول وملاحظات المرضى للبداية بنظافة تامة:</p>
            <button
              onClick={handleResetSystem}
              className="bg-red-650 hover:bg-black bg-rose-650 bg-rose-600 border border-black hover:text-[#25D366] text-white font-black px-4 py-2 rounded-none text-[10px] custom-transition cursor-pointer"
            >
              فرمتة لوحة العيادة بالكامل
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
