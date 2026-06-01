import React, { useState } from 'react';
import { 
  Beaker, 
  Search, 
  Plus, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Trash2, 
  X, 
  Calendar, 
  CheckCircle2, 
  User, 
  Building2, 
  Share2,
  DollarSign
} from 'lucide-react';
import { LabOrder, Patient } from '../types';

interface LabOrdersViewProps {
  labOrders: LabOrder[];
  patients: Patient[];
  onUpdateLabOrders: (updated: LabOrder[]) => void;
}

export default function LabOrdersView({
  labOrders,
  patients,
  onUpdateLabOrders
}: LabOrdersViewProps) {
  // Local states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'wip' | 'ready' | 'delivered'>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Lab Order Form State
  const [oPatientName, setOPatientName] = useState('');
  const [oLabName, setOLabName] = useState('');
  const [oOrderType, setOOrderType] = useState('كراون بورسلين تجميلي');
  const [oCost, setOCost] = useState('1500');
  const [oNotes, setONotes] = useState('');
  const [oDeadline, setODeadline] = useState('');
  const [oPaid, setOPaid] = useState(false);

  const filteredOrders = labOrders.filter(o => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = o.patientName.toLowerCase().includes(term) || o.labName.toLowerCase().includes(term) || o.orderType.toLowerCase().includes(term);
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Create Lab Order
  const handleAddOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oPatientName.trim() || !oLabName.trim()) return;

    const newOrder: LabOrder = {
      id: `lab_${Date.now()}`,
      patientName: oPatientName,
      labName: oLabName,
      orderType: oOrderType,
      orderDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: oDeadline || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'wip',
      cost: parseFloat(oCost) || 0,
      paid: oPaid,
      notes: oNotes
    };

    onUpdateLabOrders([newOrder, ...labOrders]);
    setShowAddModal(false);

    // Reset fields
    setOPatientName('');
    setOLabName('');
    setOCost('1500');
    setONotes('');
    setODeadline('');
    setOPaid(false);
  };

  // Change order status
  const handleToggleStatus = (id: string, newStatus: 'pending' | 'wip' | 'ready' | 'delivered') => {
    const updated = labOrders.map(o => {
      if (o.id === id) {
        return { 
          ...o, 
          status: newStatus,
          actualDeliveryDate: newStatus === 'delivered' ? new Date().toISOString().split('T')[0] : o.actualDeliveryDate
        };
      }
      return o;
    });
    onUpdateLabOrders(updated);
  };

  // Toggle paid state
  const handleTogglePaid = (id: string) => {
    const updated = labOrders.map(o => {
      if (o.id === id) {
        return { ...o, paid: !o.paid };
      }
      return o;
    });
    onUpdateLabOrders(updated);
  };

  // Delete Lab order
  const handleDeleteOrder = (id: string) => {
    if (confirm('هل ترغب في حذف طلب المعمل هذا نهائياً من سجلات العيادة؟')) {
      onUpdateLabOrders(labOrders.filter(o => o.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and control bar */}
      <div className="bg-white dark:bg-[#1C1C1A] border-2 border-black dark:border-[#E4E3E0] rounded-none p-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-black dark:border-[#E4E3E0] pb-4 mb-4">
          <div>
            <h2 className="text-sm font-black uppercase text-[#141414] dark:text-white">🔬 متابعة طلبات وتركيبات المعامل</h2>
            <p className="text-xs text-zinc-500 mt-1">تتبع مستوى تقدم تصنيع التيجان، الأطقم والمثبتات مع المعامل المعتمدة</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-black text-[#25D366] dark:bg-white dark:text-black border border-black font-black px-4 py-2.5 rounded-none text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer self-start md:self-auto"
          >
            <Plus size={16} />
            إصدار طلب معمل جديد
          </button>
        </div>

        {/* Filters and search inputs */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute right-3 top-2.5 text-zinc-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="ابحث باسم المريض، نوع التركيبة، أو اسم المعمل..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none pr-10 pl-4 py-2 text-xs font-bold text-current outline-hidden focus:border-[#25D366]"
            />
          </div>

          <div className="flex gap-1.5 flex-wrap font-mono">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-none text-[11px] font-black border transition-colors ${statusFilter === 'all' ? 'bg-black text-white dark:bg-[#E4E3E0] dark:text-black border-black' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black/30'}`}
            >
              الكل ({labOrders.length})
            </button>
            <button
              onClick={() => setStatusFilter('wip')}
              className={`px-3 py-1.5 rounded-none text-[11px] font-black border transition-colors ${statusFilter === 'wip' ? 'bg-black text-[#25D366] dark:bg-[#E4E3E0] dark:text-black border-black/30' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black/30'}`}
            >
              جاري التصنيع ({labOrders.filter(o => o.status === 'wip').length})
            </button>
            <button
              onClick={() => setStatusFilter('ready')}
              className={`px-3 py-1.5 rounded-none text-[11px] font-black border transition-colors ${statusFilter === 'ready' ? 'bg-emerald-600 text-white border-black/30' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black/30'}`}
            >
              جاهز للاستلام ({labOrders.filter(o => o.status === 'ready').length})
            </button>
            <button
              onClick={() => setStatusFilter('delivered')}
              className={`px-3 py-1.5 rounded-none text-[11px] font-black border transition-colors ${statusFilter === 'delivered' ? 'bg-zinc-600 text-white border-black/30' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black/30'}`}
            >
              تم التسليم والتركيب ({labOrders.filter(o => o.status === 'delivered').length})
            </button>
          </div>
        </div>
      </div>

      {/* Grid of laboratory orders */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white dark:bg-[#1C1C1A] border-2 border-black text-center py-20 rounded-none">
          <Beaker size={48} className="mx-auto text-zinc-300 dark:text-zinc-700 mb-2" />
          <p className="text-zinc-500 text-xs font-black">لم يتم العثور على أي طلب معمل يطابق الفلتر أو كلمة البحث</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOrders.map((order) => {
            // Check if deadline is past and status is not delivered
            const isOverdue = new Date(order.expectedDeliveryDate) < new Date() && order.status !== 'delivered';
            
            return (
              <div 
                key={order.id} 
                className="bg-white dark:bg-[#1C1C1A] border border-black dark:border-[#E4E3E0] rounded-none p-5 shadow-none space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] bg-[#E4E3E0] border border-black text-black font-extrabold px-2 py-0.5 rounded-none uppercase">
                      {order.labName}
                    </span>
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-none border border-black ${
                      order.status === 'wip' ? 'bg-blue-600 text-white' :
                      order.status === 'ready' ? 'bg-[#25D366] text-black' :
                      order.status === 'delivered' ? 'bg-zinc-700 text-white' :
                      'bg-amber-600'
                    }`}>
                      {order.status === 'wip' ? 'جاري التصنيع 🛠️' :
                       order.status === 'ready' ? 'جاهز بالمعمل 🏥' :
                       order.status === 'delivered' ? 'تم التركيب بالعيادة ✓' : 'في الانتظار ⏳'}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-current text-xs inline-flex items-center gap-1.5">
                      <User size={13} className="text-zinc-400" />
                      {order.patientName}
                    </h4>
                    <p className="text-xs text-black dark:text-white font-extrabold mt-1">الطلب: {order.orderType}</p>
                    {order.notes && (
                      <p className="text-[10px] text-zinc-500 bg-[#E4E3E0]/30 border border-black p-2 rounded-none mt-2 font-bold select-none">
                        مواصفات تجميلية: {order.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-black/20 dark:border-[#E4E3E0]/20">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-500 font-bold">تاريخ الطلب:</span>
                    <span className="font-black font-mono">{order.orderDate}</span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-500 font-bold">تاريخ التسليم المتوقع:</span>
                    <span className={`font-black inline-flex items-center gap-1 font-mono ${isOverdue ? 'text-red-600' : 'text-current'}`}>
                      <Calendar size={12} />
                      {order.expectedDeliveryDate}
                      {isOverdue && ' (متأخر ⚠️)'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-500 font-bold">التكلفة المالية من المعمل:</span>
                    <span className="font-black font-mono">
                      {order.cost.toLocaleString()} ج.م
                    </span>
                  </div>

                  {/* Actions, statuses change toggling */}
                  <div className="flex gap-1 select-none">
                    <button
                      onClick={() => handleTogglePaid(order.id)}
                      className={`flex-1 py-1.5 text-[10px] rounded-none font-black transition-colors border ${
                        order.paid ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white dark:bg-[#1C1C1A] text-zinc-500 border-black hover:bg-black hover:text-white'
                      }`}
                    >
                      {order.paid ? 'تم الدفع للمعمل ✓' : 'غير سداد للمعمل 💵'}
                    </button>
                    
                    {order.status === 'wip' && (
                      <button
                        onClick={() => handleToggleStatus(order.id, 'ready')}
                        className="bg-black text-[#25D366] dark:bg-white dark:text-black border border-black hover:bg-[#25D366] hover:text-black font-black py-1.5 px-3 rounded-none text-[10px] transition-colors"
                      >
                        تأكيد الجاهزية بالمعمل
                      </button>
                    )}

                    {order.status === 'ready' && (
                      <button
                        onClick={() => handleToggleStatus(order.id, 'delivered')}
                        className="bg-black text-[#25D366] dark:bg-white dark:text-black border border-black hover:bg-[#25D366] hover:text-black font-black py-1.5 px-3 rounded-none text-[10px] transition-colors"
                      >
                        تأكيد التركيب للمريض
                      </button>
                    )}

                    {/* Notification share whatsapp */}
                    {order.status === 'ready' && (
                      <button
                        onClick={() => {
                          const patientInfo = patients.find(p => p.name === order.patientName);
                          const text = `أهلاً بك يا ${order.patientName} 🦷🎉\nنبشرك بأن تركيبتك المخصصةقد وصلت من المعمل وبجودة ممتازة!\nيسعدنا حجز موعد التركيب والمطابقة لك قريباً بالعيادة.🌸`;
                          const phone = patientInfo ? patientInfo.phone : '';
                          window.open(`https://wa.me/2${phone}?text=${encodeURIComponent(text)}`, '_blank');
                        }}
                        className="bg-[#25D366] hover:bg-black text-black hover:text-[#25D366] p-1.5 border border-black rounded-none transition-all cursor-pointer"
                        title="تنبيه المريض واتساب بالتركيبة"
                      >
                        <Share2 size={13} />
                      </button>
                    )}

                    <button
                      onClick={() => handleDeleteOrder(order.id)}
                      className="p-1.5 text-rose-600 bg-red-100 dark:bg-red-950/20 border border-black rounded-none hover:bg-black hover:text-[#25D366] transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE LAB ORDER MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-150 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1C1C1A] rounded-none border-2 border-black w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-black dark:border-[#E4E3E0] pb-3">
              <h3 className="font-black text-xs uppercase text-[#141414] dark:text-white">إصدار طلب معمل جديد للمريض</h3>
              <button onClick={() => setShowAddModal(false)} className="text-black dark:text-white hover:text-[#25D366] cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddOrder} className="space-y-3 text-right">
              {/* Patient Selector or write custom */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">اسم المريض المستفيد:</label>
                <input
                  type="text"
                  required
                  placeholder="ابحث بالنقر واكتب الاسم..."
                  list="patients-datalist"
                  value={oPatientName}
                  onChange={(e) => setOPatientName(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold focus:border-[#25D366]"
                />
                <datalist id="patients-datalist">
                  {patients.map(p => (
                    <option key={p.id} value={p.name} />
                  ))}
                </datalist>
              </div>

              {/* Lab Name Selector */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">اسم المعمل الرقمي:</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: معمل النيل الرقمي"
                  list="labs-datalist"
                  value={oLabName}
                  onChange={(e) => setOLabName(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold focus:border-[#25D366]"
                />
                <datalist id="labs-datalist">
                  <option value="معمل النيل الرقمي (القاهرة)" />
                  <option value="معمل الدلتا لتعويضات الأسنان" />
                  <option value="معمل الشروق لتقويم وتجميل الأسنان" />
                </datalist>
              </div>

              {/* Order Type */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-500 block">نوع التركيبة / التعويض:</label>
                  <select
                    value={oOrderType}
                    onChange={(e) => setOOrderType(e.target.value)}
                    className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold"
                  >
                    <option value="تاج (كراون) زيركون">تاج (كراون) زيركون</option>
                    <option value="كراون بورسلين معدن">كراون بورسلين معدن</option>
                    <option value="طقم كامل أكريليك">طقم كامل أكريليك</option>
                    <option value="جسر ثلاثي زيركون">جسر ثلاثي زيركون</option>
                    <option value="عدسات إيماكس (Veneers)">عدسات إيماكس (Veneers)</option>
                    <option value="مثبت هاولي (Hawley Retainer)">مثبت هاولي (Hawley Retainer)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-500 block">التكلفة المتوقعة للمعمل:</label>
                  <input
                    type="number"
                    value={oCost}
                    onChange={(e) => setOCost(e.target.value)}
                    className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold font-mono"
                  />
                </div>
              </div>

              {/* Expected Date Delivery */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">تاريخ التسليم المتطلب الأخير:</label>
                <input
                  type="date"
                  required
                  value={oDeadline}
                  onChange={(e) => setODeadline(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold font-mono"
                />
              </div>

              {/* Specifications Description Notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500 block">المواصفات الفنية للتصنيع (اللون والميلان):</label>
                <textarea
                  rows={2}
                  placeholder="اكتب ميلان السن، خط الابتسامة، واللون المطلوب (مثال: A2, BL2)..."
                  value={oNotes}
                  onChange={(e) => setONotes(e.target.value)}
                  className="w-full bg-white dark:bg-[#1C1C1A] border border-black rounded-none px-3 py-2 text-xs text-current font-bold outline-hidden focus:border-[#25D366]"
                />
              </div>

              {/* Paid checkbox */}
              <div className="flex items-center gap-2 select-none">
                <input
                  type="checkbox"
                  id="paid-status-box"
                  checked={oPaid}
                  onChange={(e) => setOPaid(e.target.checked)}
                  className="w-4 h-4 text-[#25D366] accent-black bg-white border border-black rounded-none"
                />
                <label htmlFor="paid-status-box" className="text-xs font-black text-[#141414] dark:text-white">
                  تم سداد الفاتورة المالية لهذا الطلب للمعمل مسبقاً
                </label>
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
                  حفظ وإرسال أمر المعمل ✓
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
