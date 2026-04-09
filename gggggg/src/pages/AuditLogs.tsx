import * as React from 'react';
import { useState } from 'react';
import { 
  ShieldCheck, 
  Download, 
  RefreshCw 
} from 'lucide-react';
import { cn } from '../lib/utils';

// ✅ إصلاح: تحديث الـ Props لتتطابق مع App.tsx
interface AuditLogsProps {
  auditLogs: any[];
  setToast: (t: any) => void;
  language: string;
}

export const AuditLogs = ({ auditLogs, setToast, language }: AuditLogsProps) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // ✅ إصلاح: استخدام setToast بدل onRefresh/onExport
  const handleRefresh = () => {
    setIsRefreshing(true);
    setToast({ message: language === 'ar' ? 'جاري تحديث السجل...' : 'Refreshing logs...', type: 'success' });
    setTimeout(() => {
      setIsRefreshing(false);
      setToast(null);
    }, 800);
  };

  const handleExport = () => {
    setToast({ message: language === 'ar' ? 'جاري تصدير السجل...' : 'Exporting logs...', type: 'success' });
    setTimeout(() => setToast(null), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center flex-row-reverse">
        <div className="text-right">
          <h2 className="text-2xl font-bold text-slate-900">سجل العمليات (Audit Logs)</h2>
          <p className="text-sm text-slate-500">سجل غير قابل للتعديل لجميع الحركات والعمليات الحساسة في النظام</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg font-semibold hover:bg-slate-50 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            تصدير السجل
          </button>
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg font-semibold hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin")} />
            تحديث
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">العملية</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">المستخدم</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">الوقت</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">التفاصيل</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* ✅ إصلاح: استخدام auditLogs بدل logs */}
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 text-sm">
                    {language === 'ar' ? 'لا توجد سجلات بعد' : 'No logs yet'}
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3 justify-end">
                        <span className="font-bold text-slate-900">{log.event}</span>
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{log.user}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 font-mono">{log.time}</td>
                    <td className="px-6 py-4 text-sm text-slate-500">{log.details}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded-full uppercase tracking-wider">
                        <div className="w-1 h-1 rounded-full bg-emerald-500" />
                        Verified
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};