import { useState, useEffect } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

type UpdateState = 'idle' | 'checking' | 'available' | 'downloading' | 'downloaded' | 'error';

export default function UpdateNotification() {
  const [state, setState] = useState<UpdateState>('idle');
  const [version, setVersion] = useState('');
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const cleanup = window.electronAPI?.onUpdaterEvent((event: { type: string; data: any }) => {
      switch (event.type) {
        case 'checking-for-update':
          setVisible(true);
          setState('checking');
          break;
        case 'update-available':
          setState('available');
          setVersion(event.data?.version || '');
          break;
        case 'update-not-available':
          setVisible(false);
          setState('idle');
          break;
        case 'download-progress':
          setState('downloading');
          setProgress(Math.round(event.data?.percent || 0));
          break;
        case 'update-downloaded':
          setState('downloaded');
          setVersion(event.data?.version || '');
          break;
        case 'error':
          setState('error');
          setErrorMsg(event.data?.message || '');
          break;
      }
    });
    return () => { cleanup?.(); };
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 z-[9999] w-72 bg-white dark:bg-[#1C1C1A] border-2 border-[#141414] dark:border-[#E4E3E0] shadow-lg p-4">
      {state === 'checking' && (
        <div className="flex items-center gap-3">
          <RefreshCw size={16} className="animate-spin text-[#141414] dark:text-[#E4E3E0]" />
          <span className="text-xs font-bold text-[#141414] dark:text-[#E4E3E0]">جاري التحقق من التحديثات...</span>
        </div>
      )}

      {state === 'available' && (
        <div className="space-y-3">
          <p className="text-xs font-bold text-[#141414] dark:text-[#E4E3E0]">
            تحديث جديد متاح v{version} — تنزيل؟
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => { window.electronAPI?.triggerUpdate(); }}
              className="flex-1 border border-[#141414] dark:border-[#E4E3E0] bg-[#141414] dark:bg-[#E4E3E0] text-[#E4E3E0] dark:text-[#141414] text-[10px] font-black py-1.5 cursor-pointer hover:opacity-80"
            >
              نعم
            </button>
            <button
              onClick={() => setVisible(false)}
              className="flex-1 border border-[#141414] dark:border-[#E4E3E0] bg-transparent text-[#141414] dark:text-[#E4E3E0] text-[10px] font-black py-1.5 cursor-pointer hover:bg-[#141414]/10 dark:hover:bg-[#E4E3E0]/10"
            >
              لاحقاً
            </button>
          </div>
        </div>
      )}

      {state === 'downloading' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#141414] dark:text-[#E4E3E0]">جاري التحميل...</span>
            <span className="text-[10px] font-mono font-black text-[#141414] dark:text-[#E4E3E0]">{progress}%</span>
          </div>
          <div className="h-1.5 bg-[#141414]/10 dark:bg-[#E4E3E0]/10">
            <div className="h-full bg-[#25D366] transition-all duration-300" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
      )}

      {state === 'downloaded' && (
        <div className="space-y-3">
          <p className="text-xs font-bold text-[#141414] dark:text-[#E4E3E0]">
            التحديث v{version} جاهز — إعادة تشغيل الآن؟
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => { window.electronAPI?.installUpdate(); }}
              className="flex-1 border border-[#141414] dark:border-[#E4E3E0] bg-[#141414] dark:bg-[#E4E3E0] text-[#E4E3E0] dark:text-[#141414] text-[10px] font-black py-1.5 cursor-pointer hover:opacity-80"
            >
              نعم
            </button>
            <button
              onClick={() => setVisible(false)}
              className="flex-1 border border-[#141414] dark:border-[#E4E3E0] bg-transparent text-[#141414] dark:text-[#E4E3E0] text-[10px] font-black py-1.5 cursor-pointer hover:bg-[#141414]/10 dark:hover:bg-[#E4E3E0]/10"
            >
              لاحقاً
            </button>
          </div>
        </div>
      )}

      {state === 'error' && (
        <div className="flex items-start gap-2">
          <AlertTriangle size={14} className="text-red-500 shrink-0 mt-0.5" />
          <p className="text-xs text-red-500 font-bold">{errorMsg || 'حدث خطأ أثناء التحديث'}</p>
        </div>
      )}
    </div>
  );
}
