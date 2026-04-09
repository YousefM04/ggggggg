import * as React from 'react';
import { useState } from 'react';
import { Mail, Smartphone, Key } from 'lucide-react';

export const LoginPage = () => {
  const [nationalId, setNationalId] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`محاولة تسجيل الدخول:\nالرقم الوطني: ${nationalId}\nالهاتف: ${phoneNumber}\nالبريد الإلكتروني: ${email}`);
  };

  const handleSANDLogin = () => {
    alert('محاولة تسجيل الدخول عبر تطبيق سند الأردني');
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-100 to-blue-200 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-lg p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">تسجيل الدخول</h1>
          <p className="text-sm text-slate-500">أدخل بياناتك لتسجيل الدخول</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">الرقم الوطني</label>
            <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 px-3">
              <Key className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                placeholder="مثال: 123456789"
                className="w-full py-2 px-2 bg-slate-50 focus:outline-none text-right"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">رقم الهاتف</label>
            <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 px-3">
              <Smartphone className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="مثال: 0791234567"
                className="w-full py-2 px-2 bg-slate-50 focus:outline-none text-right"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">البريد الإلكتروني</label>
            <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 px-3">
              <Mail className="w-5 h-5 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                className="w-full py-2 px-2 bg-slate-50 focus:outline-none text-right"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all"
          >
            تسجيل الدخول
          </button>
        </form>

        <div className="flex items-center justify-center gap-3 mt-4">
          <span className="text-slate-400 text-sm">أو تسجيل الدخول عبر</span>
          <button
            onClick={handleSANDLogin}
            className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all text-sm font-semibold"
          >
            سند الأردني
          </button>
        </div>
      </div>
    </div>
  );
};