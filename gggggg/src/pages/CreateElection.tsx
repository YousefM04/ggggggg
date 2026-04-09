import * as React from 'react';
import { useState } from 'react';
import { 
  PlusCircle, 
  AlertCircle, 
  X, 
  ShieldCheck 
} from 'lucide-react';
import { validateGeneralList } from '../lib/electionLogic';

// ✅ إصلاح: تحديث الـ Props لتتطابق مع App.tsx
interface CreateElectionProps {
  setToast: (t: any) => void;
  language: string;
}

export const CreateElection = ({ setToast, language }: CreateElectionProps) => {
  const [electionType, setElectionType] = useState('دائرة محلية');
  const [electionTitle, setElectionTitle] = useState('');
  const [district, setDistrict] = useState('عمان');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');
  const [candidates, setCandidates] = useState<any[]>([]);
  const [newCandidateName, setNewCandidateName] = useState('');
  const [newCandidateGender, setNewCandidateGender] = useState<'male' | 'female'>('male');
  const [newCandidateAge, setNewCandidateAge] = useState(30);

  const addCandidate = () => {
    if (newCandidateName.trim()) {
      setCandidates([...candidates, { 
        id: Date.now().toString(), 
        name: newCandidateName, 
        gender: newCandidateGender, 
        age: newCandidateAge 
      }]);
      setNewCandidateName('');
    }
  };

  const removeCandidate = (id: string) => {
    setCandidates(candidates.filter(c => c.id !== id));
  };

  const validation = electionType === 'قائمة حزبية وطنية' ? validateGeneralList(candidates) : { isValid: true, errors: [] };

  // ✅ إصلاح: استخدام setToast بدل onPublish/onSaveDraft
  const handlePublish = () => {
    if (!electionTitle || !startDate || !endDate) {
      setToast({ message: language === 'ar' ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields', type: 'error' });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    if (!validation.isValid) {
      setToast({ message: language === 'ar' ? 'يرجى تصحيح أخطاء القائمة قبل النشر' : 'Please fix list errors before publishing', type: 'error' });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    if (window.confirm(language === 'ar' ? 'هل أنت متأكد من رغبتك في بدء ونشر هذه الانتخابات؟' : 'Are you sure you want to publish this election?')) {
      setToast({ message: language === 'ar' ? 'تم نشر الانتخابات بنجاح!' : 'Election published successfully!', type: 'success' });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleSaveDraft = () => {
    setToast({ message: language === 'ar' ? 'تم حفظ المسودة بنجاح' : 'Draft saved successfully', type: 'success' });
    setTimeout(() => setToast(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-right">
        <h2 className="text-2xl font-bold text-slate-900">إنشاء انتخابات جديدة</h2>
        <p className="text-sm text-slate-500">إعداد وتكوين معايير الدائرة الانتخابية أو القائمة الحزبية</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="space-y-4">
              <label className="block text-sm font-bold text-slate-700 text-right">عنوان الانتخابات</label>
              <input 
                type="text" 
                value={electionTitle}
                onChange={(e) => setElectionTitle(e.target.value)}
                placeholder="مثال: انتخابات الدائرة الأولى - عمان 2024" 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-right focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <label className="block text-sm font-bold text-slate-700 text-right">نوع الانتخاب</label>
                <select 
                  value={electionType}
                  onChange={(e) => setElectionType(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-right focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                >
                  <option>دائرة محلية</option>
                  <option>قائمة حزبية وطنية</option>
                  <option>مجلس محافظة (لامركزية)</option>
                  <option>مجلس بلدي</option>
                </select>
              </div>
              <div className="space-y-4">
                <label className="block text-sm font-bold text-slate-700 text-right">المحافظة / الدائرة</label>
                <select 
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-right focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                >
                  <option>عمان</option>
                  <option>إربد</option>
                  <option>الزرقاء</option>
                  <option>البلقاء</option>
                  <option>الكرك</option>
                  <option>معان</option>
                  <option>المفرق</option>
                  <option>الطفيلة</option>
                  <option>مادبا</option>
                  <option>جرش</option>
                  <option>عجلون</option>
                  <option>العقبة</option>
                  <option>بدو الشمال</option>
                  <option>بدو الوسط</option>
                  <option>بدو الجنوب</option>
                </select>
              </div>
            </div>

            {electionType === 'قائمة حزبية وطنية' && (
              <div className="space-y-6 pt-4 border-t border-slate-100">
                <div className="text-right">
                  <h4 className="text-lg font-bold text-slate-900">إدارة المرشحين (القائمة الحزبية)</h4>
                  <p className="text-xs text-slate-500">يجب الالتزام بترتيب الكوتا (المرأة والشباب)</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div className="md:col-span-2 space-y-2">
                    <label className="block text-xs font-bold text-slate-500 text-right">اسم المترشح</label>
                    <input 
                      type="text" 
                      value={newCandidateName}
                      onChange={(e) => setNewCandidateName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-right text-sm" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 text-right">الجنس</label>
                    <select 
                      value={newCandidateGender}
                      onChange={(e) => setNewCandidateGender(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-right text-sm"
                    >
                      <option value="male">ذكر</option>
                      <option value="female">أنثى</option>
                    </select>
                  </div>
                  <button 
                    onClick={addCandidate}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all"
                  >
                    إضافة
                  </button>
                </div>

                {candidates.length > 0 && (
                  <div className="space-y-3">
                    <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
                      <table className="w-full text-right text-sm">
                        <thead className="bg-slate-100 border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-2">الترتيب</th>
                            <th className="px-4 py-2">الاسم</th>
                            <th className="px-4 py-2">الجنس</th>
                            <th className="px-4 py-2">العمر</th>
                            <th className="px-4 py-2"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {candidates.map((c, i) => (
                            <tr key={c.id} className="border-b border-slate-100 last:border-0">
                              <td className="px-4 py-2 font-bold text-blue-600">#{i + 1}</td>
                              <td className="px-4 py-2 font-medium">{c.name}</td>
                              <td className="px-4 py-2">{c.gender === 'male' ? 'ذكر' : 'أنثى'}</td>
                              <td className="px-4 py-2">{c.age}</td>
                              <td className="px-4 py-2 text-left">
                                <button onClick={() => removeCandidate(c.id)} className="text-rose-500 hover:text-rose-700">
                                  <X className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {!validation.isValid && (
                      <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl space-y-2">
                        {validation.errors.map((err, i) => (
                          <div key={i} className="flex items-center gap-2 justify-end text-rose-600 text-xs font-bold">
                            <span>{err}</span>
                            <AlertCircle className="w-3.5 h-3.5" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <label className="block text-sm font-bold text-slate-700 text-right">تاريخ البدء</label>
                <input 
                  type="datetime-local" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-right focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all" 
                />
              </div>
              <div className="space-y-4">
                <label className="block text-sm font-bold text-slate-700 text-right">تاريخ الانتهاء</label>
                <input 
                  type="datetime-local" 
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-right focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all" 
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-bold text-slate-700 text-right">وصف الانتخابات</label>
              <textarea 
                rows={4} 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="أدخل تفاصيل إضافية حول هذه الانتخابات..." 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-right focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <button 
                onClick={handlePublish}
                className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
              >
                بدء الانتخابات ونشرها
              </button>
              <button 
                onClick={handleSaveDraft}
                className="px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
              >
                حفظ كمسودة
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h4 className="text-lg font-bold text-slate-900 text-right mb-4">قوانين عتبة الحسم</h4>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                <div className="flex items-center gap-3 justify-end mb-2">
                  <span className="text-sm font-bold text-blue-900">القائمة العامة</span>
                  <ShieldCheck className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-xs text-blue-700 text-right leading-relaxed">
                  يجب أن تحصل القائمة الحزبية على ما لا يقل عن 2.5% من مجموع الأصوات الصحيحة على مستوى المملكة.
                </p>
              </div>
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                <div className="flex items-center gap-3 justify-end mb-2">
                  <span className="text-sm font-bold text-emerald-900">الدوائر المحلية</span>
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                </div>
                <p className="text-xs text-emerald-700 text-right leading-relaxed">
                  يجب أن تحصل القائمة المحلية على ما لا يقل عن 7% من مجموع الأصوات الصحيحة في الدائرة الانتخابية.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};