import * as React from 'react';
import { useState } from 'react';
import { 
  PlusCircle, 
  Search, 
  MoreVertical 
} from 'lucide-react';
import { cn } from '../lib/utils';
import { elections } from '../mockData';

// ✅ إصلاح: تحديث الـ Props لتتطابق مع App.tsx
interface ElectionsProps {
  setActiveTab: (tab: string) => void;
  setToast: (t: any) => void;
  language: string;
}

export const Elections = ({ setActiveTab, setToast, language }: ElectionsProps) => {
  const [activeFilter, setActiveFilter] = useState('الكل');

  const filters = ['الكل', 'نشط', 'مسودة', 'مغلق', 'النتائج'];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center flex-row-reverse">
        <div className="text-right">
          <h2 className="text-2xl font-bold text-slate-900">قائمة الانتخابات</h2>
          <p className="text-sm text-slate-500">متابعة وإدارة جميع العمليات الانتخابية النشطة والمؤرشفة</p>
        </div>
        <button 
          onClick={() => setActiveTab('Create Election')}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          إنشاء انتخابات جديدة
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-right">
        <div className="p-4 border-b border-slate-100 flex items-center gap-4 flex-row-reverse">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="البحث في الانتخابات..." 
              className="w-full pr-10 pl-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>
          <div className="flex items-center gap-2 flex-row-reverse">
            {/* ✅ إصلاح: استخدام state بدل alert للفلاتر */}
            {filters.map((filter) => (
              <button 
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={cn(
                  "px-3 py-1.5 text-xs font-semibold rounded-md transition-all",
                  activeFilter === filter ? "bg-blue-600 text-white shadow-sm" : "text-slate-500 hover:bg-slate-100"
                )}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">عنوان الانتخابات</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">النوع</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">الكلية</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">الناخبون</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">الأصوات</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">نسبة المشاركة</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">الحالة</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {elections.map((election) => (
                <tr key={election.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900">{election.title}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded uppercase">{election.type}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{election.faculty}</td>
                  <td className="px-6 py-4 text-sm text-slate-900 text-center font-medium">{election.voters.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-slate-900 text-center font-medium">{election.votes.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            "h-full rounded-full",
                            election.turnout > 80 ? "bg-emerald-500" : election.turnout > 50 ? "bg-blue-500" : "bg-amber-500"
                          )}
                          style={{ width: `${election.turnout}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-700">{election.turnout}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      election.status === 'Active' || election.status === 'Voting Open' ? "bg-emerald-50 text-emerald-600" :
                      election.status === 'Results Published' ? "bg-purple-50 text-purple-600" :
                      election.status === 'Closed' ? "bg-slate-100 text-slate-600" : "bg-amber-50 text-amber-600"
                    )}>
                      <div className={cn(
                        "w-1.5 h-1.5 rounded-full",
                        election.status === 'Active' || election.status === 'Voting Open' ? "bg-emerald-500 animate-pulse" :
                        election.status === 'Results Published' ? "bg-purple-500" :
                        election.status === 'Closed' ? "bg-slate-400" : "bg-amber-500"
                      )} />
                      {election.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {/* ✅ إصلاح: استخدام setToast بدل alert */}
                    <button 
                      onClick={() => {
                        setToast({ message: `${language === 'ar' ? 'خيارات' : 'Options'}: ${election.title}`, type: 'success' });
                        setTimeout(() => setToast(null), 2000);
                      }}
                      className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-all"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-slate-100 flex justify-between items-center bg-slate-50/30">
          <p className="text-xs font-medium text-slate-500">عرض 5 من 6 انتخابات</p>
          <div className="flex items-center gap-1">
            <button className="w-8 h-8 flex items-center justify-center rounded-md bg-blue-600 text-white text-xs font-bold shadow-sm">1</button>
            <button className="w-8 h-8 flex items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 text-xs font-bold">2</button>
          </div>
        </div>
      </div>
    </div>
  );
};