import * as React from 'react';
import { useState } from 'react';
import { 
  RefreshCw, 
  Download, 
  Settings, 
  ChevronLeft, 
  Vote, 
  TrendingUp, 
  Users, 
  ShieldCheck 
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { cn } from '../lib/utils';
import { ELECTION_CONSTANTS, applyThreshold, distributeSeats, ElectionList } from '../lib/electionLogic';
import { candidateData, localCandidateData } from '../mockData';

interface ResultsProps {
  isAdmin: boolean;
  setToast: (t: any) => void;
  language: string;
}

export const Results = ({ isAdmin, setToast, language }: ResultsProps) => {
  const [view, setView] = useState<'general' | 'local'>('general');
  const [selectedDistrict, setSelectedDistrict] = useState('المنطقة الشمالية');

  const currentData = view === 'general' ? candidateData : localCandidateData;
  const totalVotes = currentData.reduce((sum, item) => sum + item.votes, 0);
  const thresholdPercent = view === 'general' ? ELECTION_CONSTANTS.GENERAL_THRESHOLD_PERCENT : ELECTION_CONSTANTS.LOCAL_THRESHOLD_PERCENT;
  const thresholdValue = totalVotes * (thresholdPercent / 100);
  const totalSeats = view === 'general' ? ELECTION_CONSTANTS.GENERAL_SEATS : 6;

  const electionLists: ElectionList[] = currentData.map(d => ({
    id: d.id,
    name: d.name,
    type: view,
    totalVotes: d.votes,
    candidates: []
  }));

  const qualifiedLists = applyThreshold(electionLists, totalVotes, thresholdPercent);
  const seatDistribution = distributeSeats(qualifiedLists, totalSeats);

  const processedData = currentData.map(d => ({
    ...d,
    seats: seatDistribution.get(d.id) || 0,
    passedThreshold: d.votes >= thresholdValue
  })).sort((a, b) => b.votes - a.votes);

  const blockchainData = [
    { hash: '0x8a119ae7...', block: '124,562', time: '1m ago', proof: 'zkp_2j5...o9k5u2e', status: 'مؤكد' },
    { hash: '0x3a5abc9f...', block: '124,561', time: '3m ago', proof: 'zkp_7u7...u6p9r1m', status: 'مؤكد' },
    { hash: '0x1111a1ff...', block: '124,560', time: '5m ago', proof: 'zkp_1m2...u7y1p5b', status: 'مؤكد' },
    { hash: '0x2222b2ee...', block: '124,559', time: '8m ago', proof: 'zkp_7p7...u1p2o9r', status: 'مؤكد' },
    { hash: '0x3333c3dd...', block: '124,558', time: '10m ago', proof: 'zkp_u1p...u7y1p5b', status: 'مؤكد' },
    { hash: '0x4444d4cc...', block: '124,557', time: '12m ago', proof: 'zkp_r5t...u1p2o9r', status: 'مؤكد' },
    { hash: '0x5555e5bb...', block: '124,556', time: '15m ago', proof: 'zkp_u7y...u7y1p5b', status: 'مؤكد' },
    { hash: '0x6666f6aa...', block: '124,555', time: '18m ago', proof: 'zkp_1p2...u1p2o9r', status: 'مؤكد' },
    { hash: '0x7777g799...', block: '124,554', time: '20m ago', proof: 'zkp_u1p...u7y1p5b', status: 'مؤكد' },
    { hash: '0x8888h888...', block: '124,553', time: '22m ago', proof: 'zkp_g5h...u1p2o9r', status: 'مؤكد' },
  ];

  const districts = ['عمان', 'الزرقاء', 'العاصمة - المنطقة الأولى', 'العاصمة - المنطقة الثانية', 'المنطقة الشمالية', 'المنطقة الجنوبية', 'المنطقة الوسطى', 'معان', 'الكرك'];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* View Toggle */}
      <div className="flex justify-between items-center">
        <button 
          onClick={() => {
            setToast({ message: language === 'ar' ? 'جاري تحديث النتائج من البلوكشين...' : 'Updating results from blockchain...', type: 'success' });
            setTimeout(() => setToast(null), 3000);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-white text-slate-600 rounded-xl text-xs font-bold border border-slate-200 hover:bg-slate-50 transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          تحديث حي
        </button>
        <div className="flex gap-3">
          <button 
            onClick={() => {
              setToast({ message: language === 'ar' ? 'جاري تصدير التقرير...' : 'Exporting report...', type: 'success' });
              setTimeout(() => setToast(null), 3000);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-white text-slate-600 rounded-xl text-xs font-bold border border-slate-200 hover:bg-slate-50 transition-all"
          >
            <Download className="w-4 h-4" />
            تصدير التقرير
          </button>
          <button 
            onClick={() => setView(view === 'general' ? 'local' : 'general')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold border border-blue-100 hover:bg-blue-100 transition-all"
          >
            <Settings className="w-4 h-4" />
            تبديل عرض الإحصائيات ({view === 'general' ? 'الدوائر المحلية' : 'القائمة العامة'})
          </button>
        </div>
      </div>

      {/* Governorate Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {districts.map((district) => (
          <button
            key={district}
            onClick={() => {
              setSelectedDistrict(district);
              setToast({ message: language === 'ar' ? `عرض نتائج ${district}` : `Viewing results for ${district}`, type: 'success' });
              setTimeout(() => setToast(null), 2000);
            }}
            className={cn(
              "px-6 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border",
              selectedDistrict === district 
                ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/20" 
                : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
            )}
          >
            {district}
          </button>
        ))}
      </div>

      {/* Top Marquee */}
      {/* ✅ إصلاح: تم نقل animate-marquee إلى tailwind.config.js — راجع التعليمات أدناه */}
      <div className="bg-indigo-900 text-white py-2 overflow-hidden whitespace-nowrap rounded-xl shadow-lg">
        <div className="animate-marquee inline-block font-bold text-sm">
          <span className="mx-8">في الدائرة الأولى (عمان): نسبة المشاركة تجاوزت 45%</span>
          <span className="mx-8">•</span>
          <span className="mx-8">اكتمال مزامنة الكتلة رقم 1,245,562 بنجاح</span>
          <span className="mx-8">•</span>
          <span className="mx-8">نظام ZKP يعمل بكفاءة 100% في جميع الدوائر</span>
          <span className="mx-8">•</span>
          <span className="mx-8">تحديث النتائج الحية كل 5 دقائق</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {isAdmin ? (
          <>
            {/* Vote Distribution */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center">
              <div className="text-right w-full mb-6">
                <h3 className="text-lg font-bold text-slate-900">توزيع الأصوات</h3>
                <p className="text-xs text-slate-400">النسبة المئوية للمرشحين</p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={processedData.slice(0, 5)}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="votes"
                    >
                      {processedData.slice(0, 5).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color || '#2563eb'} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full space-y-2 mt-4">
                {processedData.slice(0, 3).map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="font-medium text-slate-600">{item.name}</span>
                    </div>
                    <span className="font-bold text-slate-900">{(item.votes / totalVotes * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Results Chart */}
            <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded-full uppercase tracking-wider">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    مباشر
                  </div>
                  <div className="text-right">
                    <h3 className="text-lg font-bold text-slate-900">النتائج الحية</h3>
                    <p className="text-xs text-slate-400">تحديث لحظي لفرز الأصوات</p>
                  </div>
                </div>
              </div>

              {/* District Filter Scroll */}
              <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                <button className="p-1 text-slate-400 hover:text-slate-600">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                {districts.map((d) => (
                  <button
                    key={d}
                    onClick={() => setSelectedDistrict(d)}
                    className={cn(
                      "px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all",
                      selectedDistrict === d ? "bg-blue-600 text-white shadow-md" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                    )}
                  >
                    {d}
                  </button>
                ))}
                <button className="p-1 text-slate-400 hover:text-slate-600">
                  <ChevronLeft className="w-5 h-5 rotate-180" />
                </button>
              </div>

              <div className="h-64 w-full border-b border-l border-slate-100 relative">
                <div className="absolute inset-0 flex items-end justify-around px-4">
                  {processedData.slice(0, 6).map((item, i) => (
                    <div key={i} className="flex flex-col items-center gap-2 w-full">
                      <div 
                        className="w-8 bg-blue-500 rounded-t-lg transition-all duration-1000"
                        style={{ height: `${(item.votes / processedData[0].votes * 100)}%` }}
                      />
                      <span className="text-[8px] font-bold text-slate-400 rotate-45 mt-2 whitespace-nowrap">{item.name}</span>
                    </div>
                  ))}
                </div>
                {/* Grid lines */}
                {[0, 1, 2, 3, 4].map(i => (
                  <div key={i} className="absolute w-full border-t border-slate-50" style={{ bottom: `${i * 25}%` }}>
                    <span className="absolute -right-6 -top-2 text-[10px] text-slate-300">{i}</span>
                  </div>
                ))}
              </div>
              <div className="text-center mt-12">
                <p className="text-xs font-bold text-slate-400">مرشح {selectedDistrict}</p>
              </div>
            </div>
          </>
        ) : (
          <div className="lg:col-span-3 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <div className="text-right mb-8">
              <h3 className="text-2xl font-black text-slate-900">
                {view === 'general' ? 'نتائج القائمة العامة' : `نتائج الدائرة: ${selectedDistrict}`}
              </h3>
              <p className="text-slate-500">ترتيب القوائم حسب عدد الأصوات</p>
            </div>
            <div className="space-y-4">
              {processedData.map((item, i) => (
                <div key={i} className="flex items-center gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-md transition-all group">
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-xl font-black text-slate-300 group-hover:text-blue-600 transition-colors">
                    {i + 1}
                  </div>
                  <div className="flex-1 text-right">
                    <div className="flex items-center justify-end gap-3 mb-1">
                      {item.passedThreshold && (
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full">تجاوز العتبة</span>
                      )}
                      <h4 className="text-lg font-bold text-slate-900">{item.name}</h4>
                    </div>
                    <div className="flex items-center justify-end gap-4">
                      <div className="text-right">
                        <p className="text-[10px] text-slate-400 font-bold uppercase">الأصوات</p>
                        <p className="text-sm font-black text-slate-700">{item.votes.toLocaleString()}</p>
                      </div>
                      <div className="w-px h-6 bg-slate-200" />
                      <div className="text-right">
                        <p className="text-[10px] text-slate-400 font-bold uppercase">النسبة</p>
                        <p className="text-sm font-black text-blue-600">{(item.votes / totalVotes * 100).toFixed(2)}%</p>
                      </div>
                      {item.seats > 0 && (
                        <>
                          <div className="w-px h-6 bg-slate-200" />
                          <div className="text-right">
                            <p className="text-[10px] text-slate-400 font-bold uppercase">المقاعد</p>
                            <p className="text-sm font-black text-indigo-600">{item.seats}</p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-200 shrink-0">
                    <div className="w-full h-full" style={{ backgroundColor: item.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
            <Vote className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">إجمالي الأصوات</p>
          <h3 className="text-2xl font-black text-slate-900">{totalVotes.toLocaleString()}</h3>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-4">
            <TrendingUp className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">نسبة المشاركة</p>
          <h3 className="text-2xl font-black text-slate-900">{(totalVotes / 4500000 * 100).toFixed(1)}%</h3>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4">
            <Users className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">الكتلة الناخبة</p>
          <h3 className="text-2xl font-black text-slate-900">100,000</h3>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">حالة النظام</p>
          <h3 className="text-2xl font-black text-emerald-600">آمن / متصل</h3>
        </div>
      </div>

      {/* Blockchain Explorer */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-8">
          <div className="text-right">
            <h3 className="text-xl font-bold text-slate-900">Blockchain Explorer</h3>
            <p className="text-sm text-slate-400">سجل العمليات غير القابل للتعديل</p>
          </div>
          <button 
            onClick={() => {
              setToast({ message: language === 'ar' ? 'جاري تصدير تقرير البلوكشين...' : 'Exporting blockchain report...', type: 'success' });
              setTimeout(() => setToast(null), 3000);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all"
          >
            <Download className="w-4 h-4" />
            تصدير التقرير
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="border-b border-slate-100">
              <tr>
                <th className="px-4 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">العملية (Hash)</th>
                <th className="px-4 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">رقم الكتلة</th>
                <th className="px-4 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">التوقيت</th>
                <th className="px-4 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">إثبات ZKP</th>
                <th className="px-4 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {blockchainData.map((tx, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-4 text-xs font-mono text-blue-600">{tx.hash}</td>
                  <td className="px-4 py-4 text-xs font-bold text-slate-600">{tx.block}</td>
                  <td className="px-4 py-4 text-xs text-slate-400">{tx.time}</td>
                  <td className="px-4 py-4 text-xs font-mono text-slate-300">{tx.proof}</td>
                  <td className="px-4 py-4">
                    <span className="px-2 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded-lg">
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 flex justify-center">
          <button 
            onClick={() => {
              setToast({ message: language === 'ar' ? 'تم تحديث سجل البلوكشين بنجاح' : 'Blockchain log updated successfully', type: 'success' });
              setTimeout(() => setToast(null), 2000);
            }}
            className="flex items-center gap-2 px-6 py-2 bg-slate-50 text-slate-500 rounded-xl text-xs font-bold border border-slate-100 hover:bg-slate-100 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            تحديث السجل
          </button>
        </div>
      </div>
    </div>
  );
};