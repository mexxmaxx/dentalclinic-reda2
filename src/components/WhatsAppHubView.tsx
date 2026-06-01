import React, { useState } from 'react';
import { 
  MessageSquare, 
  Plus, 
  Trash2, 
  Save, 
  Building2, 
  Users, 
  Check, 
  ExternalLink,
  Edit,
  Clipboard,
  HelpCircle,
  X
} from 'lucide-react';
import { MessageTemplate, Patient, ClinicConfig } from '../types';

interface WhatsAppHubViewProps {
  templates: MessageTemplate[];
  patients: Patient[];
  clinicConfig: ClinicConfig;
  onUpdateTemplates: (updated: MessageTemplate[]) => void;
}

export default function WhatsAppHubView({
  templates,
  patients,
  clinicConfig,
  onUpdateTemplates
}: WhatsAppHubViewProps) {
  // Local state
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(templates[0]?.id || '');
  const [showAddTemplateModal, setShowAddTemplateModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<'all' | 'unpaid' | 'overdue' | 'active'>('all');
  
  // New Template form state
  const [tTitle, setTTitle] = useState('');
  const [tCategory, setTCategory] = useState<'reminder' | 'followup' | 'lab_ready' | 'installment' | 'custom'>('custom');
  const [tText, setTText] = useState('');

  // Editing template
  const activeTemplate = templates.find(t => t.id === selectedTemplateId) || templates[0];

  // Evaluations of placeholder replacement
  const replacePlaceholders = (text: string, pat: Patient): string => {
    let replaced = text;
    replaced = replaced.replace(/\[name\]/g, pat.name);
    replaced = replaced.replace(/\[next_date\]/g, pat.nextAppointmentDate || 'يُحدد لاحقاً');
    replaced = replaced.replace(/\[time\]/g, pat.nextAppointmentTime || 'يُحدد لاحقاً');
    replaced = replaced.replace(/\[session\]/g, `${pat.completedSessions}/${pat.totalSessions}`);
    replaced = replaced.replace(/\[paid\]/g, pat.paidAmount.toLocaleString());
    replaced = replaced.replace(/\[remaining\]/g, (pat.totalCost - pat.paidAmount).toLocaleString());
    replaced = replaced.replace(/\[doctor\]/g, clinicConfig.doctorName);
    return replaced;
  };

  // Grouped patients for broadcasting list
  const broadcastPatients = patients.filter(p => {
    if (selectedGroup === 'active') return p.status === 'active';
    if (selectedGroup === 'unpaid') return (p.totalCost - p.paidAmount) > 0;
    if (selectedGroup === 'overdue') return p.status === 'pending';
    return true; // All
  });

  // Create Template
  const handleCreateTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tTitle.trim() || !tText.trim()) return;

    const newTemp: MessageTemplate = {
      id: `temp_${Date.now()}`,
      title: tTitle,
      category: tCategory,
      text: tText
    };

    const updated = [...templates, newTemp];
    onUpdateTemplates(updated);
    setSelectedTemplateId(newTemp.id);
    setShowAddTemplateModal(false);

    // Reset
    setTTitle('');
    setTText('');
  };

  // Delete Template
  const handleDeleteTemplate = (id: string) => {
    if (templates.length <= 1) {
      alert('يجب الإبقاء على قالب واحد للرسائل على الأقل!');
      return;
    }
    if (confirm('هل أنت متأكد من رغبتك في حذف قالب الرسائل هذا نهائياً من عيادتك؟')) {
      const updated = templates.filter(t => t.id !== id);
      onUpdateTemplates(updated);
      setSelectedTemplateId(updated[0]?.id || '');
    }
  };

  // Update original template content
  const handleSaveActiveTemplate = (text: string) => {
    const updated = templates.map(t => {
      if (t.id === selectedTemplateId) {
        return { ...t, text };
      }
      return t;
    });
    onUpdateTemplates(updated);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Panel 1: Template configurations and editing (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-[#1C1C1A] border-2 border-black dark:border-[#E4E3E0] rounded-none p-5 space-y-4 shadow-none">
          <div className="flex items-center justify-between border-b border-black dark:border-[#E4E3E0] pb-3">
            <div>
              <h3 className="font-black text-xs uppercase text-[#141414] dark:text-white">📝 قوالب رسائل العيادة</h3>
              <p className="text-xs text-zinc-500">إدارة القوالب وإضافة وسوم النصوص التلقائية</p>
            </div>
            
            <button
              onClick={() => setShowAddTemplateModal(true)}
              className="bg-black hover:bg-zinc-800 text-[#25D366] dark:bg-white dark:text-black border border-black p-1.5 rounded-none transition-colors cursor-pointer"
              title="إضافة قالب جديد"
            >
              <Plus size={16} />
            </button>
          </div>

          {/* Selector of templates */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-zinc-500 block">اختر القالب للتعديل والحفط:</label>
            <select
              value={selectedTemplateId}
              onChange={(e) => setSelectedTemplateId(e.target.value)}
              className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none text-xs font-bold p-2 text-current focus:border-[#25D366]"
            >
              {templates.map(t => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
          </div>

          {activeTemplate && (
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[10px] font-black uppercase text-zinc-500">نص الرسالة الأساسي:</span>
                  <button
                    onClick={() => handleDeleteTemplate(activeTemplate.id)}
                    className="text-red-650 hover:underline flex items-center gap-0.5 text-xs font-black"
                  >
                    <Trash2 size={12} />
                    حذف القالب
                  </button>
                </div>
                <textarea
                  rows={8}
                  value={activeTemplate.text}
                  onChange={(e) => handleSaveActiveTemplate(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none p-3 text-xs font-bold text-current outline-hidden focus:border-[#25D366] leading-relaxed"
                />
              </div>

              {/* Dynamic tag guidelines helper */}
              <div className="bg-[#E4E3E0]/30 dark:bg-zinc-900/60 p-4 rounded-none border border-black text-xs text-[#141414] dark:text-white space-y-2">
                <span className="font-extrabold text-[#25D366] bg-black px-2 py-0.5 rounded-none border border-black text-[10px] inline-flex items-center gap-1 select-none">
                  <HelpCircle size={12} />
                  الوسوم الديناميكية الممكن استخدامها:
                </span>
                <p className="text-[10px] text-zinc-500 leading-relaxed font-bold">أي نص تضعه بين معقوفتين سيتحول تلقائياً لبيانات المريض من ملفه:</p>
                <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono leading-tight">
                  <div><span className="font-black text-[#141414] dark:text-current bg-[#E4E3E0] px-1">[name]</span>: اسم المريض</div>
                  <div><span className="font-black text-[#141414] dark:text-current bg-[#E4E3E0] px-1">[next_date]</span>: ميعاد الزيارة</div>
                  <div><span className="font-black text-[#141414] dark:text-current bg-[#E4E3E0] px-1">[time]</span>: ميعاد الساعة</div>
                  <div><span className="font-black text-[#141414] dark:text-current bg-[#E4E3E0] px-1">[session]</span>: الجلسات</div>
                  <div><span className="font-black text-[#141414] dark:text-current bg-[#E4E3E0] px-1">[paid]</span>: المسدد</div>
                  <div><span className="font-black text-[#141414] dark:text-current bg-[#E4E3E0] px-1">[remaining]</span>: المتبقي</div>
                  <div><span className="font-black text-[#141414] dark:text-current bg-[#E4E3E0] px-1">[doctor]</span>: الطبيب</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Panel 2: Bulk Messaging & Individual click wizard (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-[#1C1C1A] border-2 border-black dark:border-[#E4E3E0] rounded-none p-5 shadow-none space-y-4">
          <div className="border-b border-black dark:border-[#E4E3E0] pb-3">
            <h3 className="font-black text-xs uppercase text-[#141414] dark:text-white">📲 السلسلة الجماعية والمراسلة الموجهة</h3>
            <p className="text-xs text-zinc-500">توجيه الرسائل المخصصة بالتتابع للمرضى دون دفع أي رسوم حظر</p>
          </div>

          <div className="grid grid-cols-2 gap-2 pb-2">
            <div>
              <label className="text-[10px] font-black uppercase text-zinc-500 block mb-1">تحديد مجموعة المستلمون:</label>
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value as any)}
                className="w-full bg-white dark:bg-[#1C1C1A] border border-black p-2 text-xs font-bold text-current focus:border-[#25D366]"
              >
                <option value="all">جميع المرضى ({patients.length})</option>
                <option value="active">الحالات النشطة فقط ({patients.filter(p => p.status === 'active').length})</option>
                <option value="unpaid">الذين عليهم أقساط مالية لم تُدفع ({patients.filter(p => (p.totalCost - p.paidAmount) > 0).length})</option>
                <option value="overdue">تأخروا في الحضور والزيارة ({patients.filter(p => p.status === 'pending').length})</option>
              </select>
            </div>

            <div>
              <span className="text-[10px] font-black uppercase text-zinc-500 block mb-1">النموذج النشط للرسائل:</span>
              <p className="bg-[#E4E3E0]/30 border border-black p-2 text-xs font-black truncate text-[#141414] dark:text-white">
                {activeTemplate?.title || 'نموذج البث الرئيسي'}
              </p>
            </div>
          </div>

          <span className="text-[11px] uppercase font-black text-zinc-500 block">معاينة الرسائل وقائمة الإرسال الفردي الحالية:</span>
          
          <div className="space-y-3.5 max-h-[460px] overflow-y-auto divide-y divide-black/10 dark:divide-[#E4E3E0]/15 pr-1">
            {broadcastPatients.length === 0 ? (
              <div className="text-center py-20 text-zinc-500 text-xs font-bold">
                لا يوجد مرضى ينطبق عليهم وضع هذه المجموعة المحددة بالإرسال.
              </div>
            ) : (
              broadcastPatients.map((pat) => {
                const draftText = activeTemplate ? replacePlaceholders(activeTemplate.text, pat) : '';
                return (
                  <div key={pat.id} className="pt-3.5 space-y-2 flex flex-col justify-between first:pt-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-[#25D366] border border-black"></span>
                        <h5 className="font-extrabold text-xs text-black dark:text-white">{pat.name}</h5>
                        <span className="text-[10px] text-zinc-500 font-mono">({pat.phone})</span>
                      </div>
                      
                      <button
                        onClick={() => {
                          const url = `https://wa.me/2${pat.phone}?text=${encodeURIComponent(draftText)}`;
                          window.open(url, '_blank');
                        }}
                        className="bg-[#25D366] text-black border border-black font-black px-3 py-1 text-[10.5px] rounded-none hover:bg-black hover:text-[#25D366] transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        أرسل واتساب 📲
                      </button>
                    </div>

                    <div className="p-3 bg-white dark:bg-[#1C1C1A] text-xs text-zinc-800 dark:text-zinc-205 rounded-none leading-relaxed whitespace-pre-line border border-black font-bold">
                      {draftText}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* CREATE NEW TEMPLATE MODAL */}
      {showAddTemplateModal && (
        <div className="fixed inset-0 bg-black/60 z-150 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1C1C1A] rounded-none border-2 border-black w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-black dark:border-[#E4E3E0] pb-3">
              <h3 className="font-black text-xs uppercase text-[#141414] dark:text-white">إضافة قالب رسالة عيادة جديد</h3>
              <button onClick={() => setShowAddTemplateModal(false)} className="text-black dark:text-white hover:text-[#25D366] cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateTemplate} className="space-y-3 text-right">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">عنوان القالب (لأغراض العرض بالعيادة):</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: رسالة تذكير الاستلام من المعمل"
                  value={tTitle}
                  onChange={(e) => setTTitle(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold focus:border-[#25D366]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">فئة تصنيف النموذج:</label>
                <select
                  value={tCategory}
                  onChange={(e) => setTCategory(e.target.value as any)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold focus:border-[#25D366]"
                >
                  <option value="reminder">تذكير بالمواعيد</option>
                  <option value="followup">متابعة ما بعد الجلسات</option>
                  <option value="lab_ready">إعلام جاهزية تركيبات المعامل</option>
                  <option value="installment">تذكير سداد الأقساط المالية</option>
                  <option value="custom">قوالب العيادة العامة</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">صيغة ونص الرسالة المقترحة:</label>
                <textarea
                  rows={6}
                  required
                  placeholder="أهلاً بك يا [name]، تذكير بموعدك القريب في عيادة التقويم غداً [next_date]..."
                  value={tText}
                  onChange={(e) => setTText(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none p-3 text-xs text-current font-bold outline-hidden focus:border-[#25D366]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddTemplateModal(false)}
                  className="px-4 py-2 text-xs font-black bg-[#E4E3E0]/75 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black border border-black text-black rounded-none transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-black bg-[#25D366] text-black border border-black hover:bg-black hover:text-[#25D366] rounded-none transition-colors"
                >
                  حفظ القالب الجديد ✓
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
