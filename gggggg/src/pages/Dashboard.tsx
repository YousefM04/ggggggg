import * as React from 'react';
import { useState } from 'react';
import { 
  RefreshCw, 
  CheckCircle2, 
  TrendingUp, 
  ShieldCheck, 
  Loader2,
  LayoutDashboard
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { cn } from '../lib/utils';
import { ELECTION_CONSTANTS } from '../lib/electionLogic';
import { StatCard } from '../components/layout/StatCard';
import { hourlyData } from '../mockData';

interface DashboardProps {
  onReset: () => Promise<void>;
  onRefresh: () => void;
  dbElections: any[];
  setToast: (t: any) => void;
  language: string;
}

export const Dashboard = ({ onReset, onRefresh, dbElections, setToast, language }: DashboardProps) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const totalVotes = dbElections.reduce((sum, e) => sum + (e.votes || 0), 0);
  const generalElection = dbElections.find(e => e.type === 'عام');
  const generalVotes = generalElection?.votes || 0;
  const threshold = generalVotes * (ELECTION_CONSTANTS.GENERAL_THRESHOLD_PERCENT / 100);
  const totalVoters = dbElections.reduce((sum, e) => sum + (e.voters || 0), 0);
  const turnout = totalVoters > 0 ? (totalVotes / totalVoters) * 100 : 0;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      setToast({ message: language === 'ar' ? 'جاري تحديث البيانات...' : 'Refreshing data...', type: 'success' });
      await onRefresh();
    } finally {
      setTimeout(() => {
        setIsRefreshing(false);
        setToast(null);
      }, 1000);
    }
  };

  const handleReset = async () => {
    if (isResetting) return;
    setIsResetting(true);
    try {
      await onReset();
    } catch (error) {
      console.error("Reset failed in Dashboard:", error);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center flex-row-reverse mb-2">
        <div className="text-right">
          <h2 className="text-2xl font-bold text-slate-900">لوحة التحكم</h2>
          <p className="text-sm text-slate-500">نظرة عامة على سير العملية الانتخابية</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-4 py-2 bg-white text-slate-600 border border-slate-200 rounded-lg font-bold hover:bg-slate-50 transition-all disabled:opacity-50"
          >
            <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin")} />
            تحديث البيانات
          </button>
          <button 
            onClick={handleReset}
            disabled={isResetting}
            className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 border border-rose-100 rounded-lg font-bold hover:bg-rose-100 transition-all disabled:opacity-50"
          >
            {isResetting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            {isResetting ? (language === 'ar' ? 'جاري التهيئة...' : 'Resetting...') : (language === 'ar' ? 'إعادة تهيئة النظام' : 'Reset System')}
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title="إجمالي الأصوات المفرزة" 
          value={totalVotes.toLocaleString()} 
          subValue={`من أصل ${totalVoters.toLocaleString()} ناخب`} 
          trend="up" 
          trendValue="12.4%" 
          icon={CheckCircle2} 
          color="bg-blue-50 text-blue-600" 
        />
        <StatCard 
          title="نسبة الاقتراع العامة" 
          value={`${turnout.toFixed(1)}%`} 
          subValue="الهدف: 40%" 
          trend="up" 
          trendValue="4.2%" 
          icon={TrendingUp} 
          color="bg-emerald-50 text-emerald-600" 
        />
        <StatCard 
          title="عتبة الحسم (2.5%)" 
          value={threshold.toLocaleString()} 
          subValue="الحد الأدنى لدخول البرلمان" 
          icon={ShieldCheck} 
          color="bg-amber-50 text-amber-600" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div className="text-right w-full">
            <h3 className="text-lg font-bold text-slate-900">نشاط التصويت بالساعة</h3>
            <p className="text-sm text-slate-500">انتخابات مجلس النواب 2024 — تحديث حي</p>
          </div>
        </div>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="time" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#94a3b8' }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#94a3b8' }} 
              />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Line 
                type="monotone" 
                dataKey="votes" 
                stroke="#2563eb" 
                strokeWidth={3} 
                dot={{ r: 4, fill: '#2563eb', strokeWidth: 2, stroke: '#fff' }} 
                activeDot={{ r: 6 }} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="text-right mb-6">
          <h3 className="text-lg font-bold text-slate-900">توزيع المقاعد (138 مقعداً)</h3>
          <p className="text-sm text-slate-500">توزيع المقاعد حسب القانون الجديد</p>
        </div>
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <div className="flex justify-between items-center mb-2 flex-row-reverse">
              <span className="text-sm font-bold text-slate-700">القائمة العامة (الحزبية)</span>
              <span className="text-sm font-bold text-blue-600">41 مقعداً</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600" style={{ width: '29.7%' }} />
            </div>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <div className="flex justify-between items-center mb-2 flex-row-reverse">
              <span className="text-sm font-bold text-slate-700">الدوائر المحلية</span>
              <span className="text-sm font-bold text-emerald-600">97 مقعداً</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-600" style={{ width: '70.3%' }} />
            </div>
          </div>
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2 justify-end text-xs text-slate-400">
              <span>كوتا المرأة: 18 مقعداً</span>
              <div className="w-1 h-1 rounded-full bg-slate-300" />
              <span>المسيحيين: 9 مقاعد</span>
              <div className="w-1 h-1 rounded-full bg-slate-300" />
              <span>الشركس/الشيشان: 3 مقاعد</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);
};