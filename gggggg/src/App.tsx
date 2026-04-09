


import * as React from 'react';
import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Vote, 
  PlusCircle, 
  Users, 
  BarChart3, 
  Settings as SettingsIcon, 
  ChevronLeft, 
  Bell,
  Search,
  AlertCircle,
  ShieldCheck,
  FileText,
  X,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { 
  auth, 
  db, 
  loginWithGoogle, 
  logout, 
  handleFirestoreError 
} from './firebase';
import { 
  onAuthStateChanged, 
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  doc, 
  updateDoc, 
  setDoc, 
  getDoc, 
  getDocs,
  writeBatch,
  Timestamp,
  limit
} from 'firebase/firestore';

// Components
import { ErrorBoundary } from './components/ErrorBoundary';
import { SidebarItem } from './components/layout/SidebarItem';

// Pages
import { Dashboard } from './pages/Dashboard';
import { CreateElection } from './pages/CreateElection';
import { VoterRegistry } from './pages/VoterRegistry';
import { Results } from './pages/Results';
import { AuditLogs } from './pages/AuditLogs';
import { VotingPage } from './pages/VotingPage';
import { Settings } from './pages/Settings';
import { Elections } from './pages/Elections';

// Mock Data (for seeding/fallback)
import { elections } from './mockData';



export default function App() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const [searchQuery, setSearchQuery] = useState('');

  // --- تم التعديل هنا لتخطي صفحة تسجيل الدخول ---
  const [user, setUser] = useState<any>({ 
    email: 'yousefx940@gmail.com', 
    uid: '123',
    displayName: 'يوسف (تجربة النظام)',
    photoURL: null
  });
  const [isAuthReady, setIsAuthReady] = useState(true); 
  // ------------------------------------------

  const [userProfile, setUserProfile] = useState<any>({
    role: 'admin',
    displayName: 'يوسف (تجربة النظام)',
    email: 'yousefx940@gmail.com'
  });
  
  const [voters, setVoters] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [dbElections, setDbElections] = useState<any[]>([]);
  const [activeSettingsSubTab, setActiveSettingsSubTab] = useState<'menu' | 'profile' | 'security'>('menu');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editProfileData, setEditProfileData] = useState({
    displayName: '',
    email: '',
    nationalId: ''
  });
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  const [voterSearchQuery, setVoterSearchQuery] = useState('');

  const isAdmin = user?.email === 'yousefx940@gmail.com' || user?.email === 'yousefabuhelwa@gmail.com';

  const t = {
    ar: {
      dashboard: 'لوحة التحكم',
      createelection: 'إنشاء انتخابات',
      voterregistry: 'سجل الناخبين',
      results: 'النتائج النهائية',
      auditlogs: 'سجل العمليات',
      elections: 'الانتخابات',
      voting: 'التصويت الإلكتروني',
      settings: 'الإعدادات',
      notifications: 'الإشعارات',
      search: 'بحث سريع...',
      logout: 'تسجيل الخروج',
      systemName: 'نظام الاقتراع',
      country: 'المملكة الأردنية',
      admin: 'مسؤول النظام',
      voter: 'ناخب مسجل',
      unauthorized: 'غير مصرح بالدخول',
      unauthorizedDesc: 'ليس لديك الصلاحيات الكافية لعرض هذه الصفحة.',
      back: 'العودة',
      connected: 'متصل بالنظام',
      pollingCenter: 'مركز الاقتراع #104',
      language: 'English'
    },
    en: {
      dashboard: 'Dashboard',
      createelection: 'Create Election',
      voterregistry: 'Voter Registry',
      results: 'Final Results',
      auditlogs: 'Audit Logs',
      elections: 'Elections',
      voting: 'E-Voting',
      settings: 'Settings',
      notifications: 'Notifications',
      search: 'Quick search...',
      logout: 'Logout',
      systemName: 'Voting System',
      country: 'Jordanian Kingdom',
      admin: 'System Admin',
      voter: 'Registered Voter',
      unauthorized: 'Unauthorized Access',
      unauthorizedDesc: 'You do not have sufficient permissions to view this page.',
      back: 'Go Back',
      connected: 'System Connected',
      pollingCenter: 'Polling Center #104',
      language: 'العربية'
    }
  }[language];

  useEffect(() => {
    // تم تعطيل مراقبة Firebase مؤقتاً لكي لا يتم عمل Override للمستخدم الوهمي
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // ... الكود الأصلي ...
    });
    return () => unsubscribe();
   
  }, []);

  useEffect(() => {
    if (!user) return;
    // هنا يمكن استمرار جلب البيانات من Firestore إذا كانت القاعدة تسمح بذلك
    // أو اتركها لإظهار الـ Mock Data
  }, [user, isAdmin]);

  const handleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    // للمحاكاة: فقط نقوم بتصفير المستخدم محلياً
    setUser(null);
    setActiveTab('Dashboard');
  };

  const addAuditLog = async (event: string, user: string, details: string) => {
    try {
      await addDoc(collection(db, 'audit_logs'), {
        event, user, uid: '123', time: Timestamp.now(), details
      });
    } catch (error) {
      console.log("Log stored locally (Database not connected)");
    }
  };

  const handleRefreshData = async () => {
     setToast({ message: language === 'ar' ? 'تحديث البيانات الوهمية...' : 'Refreshing mock data...', type: 'success' });
     setTimeout(() => setToast(null), 2000);
  };

  const handleSaveProfile = async () => {
    setIsEditingProfile(false);
    setToast({ message: language === 'ar' ? 'تم التحديث (محلي)' : 'Updated (Local)', type: 'success' });
  };

  const handleResetSystem = async () => {
    window.confirm('إعادة تهيئة النظام؟ (محاكاة)');
  };

  if (!isAuthReady) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className={cn("flex h-screen bg-slate-50 font-sans", language === 'ar' ? "text-right" : "text-left")} dir={language === 'ar' ? "rtl" : "ltr"}>
        {/* Sidebar */}
        <aside className={cn(
          "bg-white border-slate-200 transition-all duration-300 flex flex-col z-30",
          language === 'ar' ? "border-l" : "border-r",
          isSidebarCollapsed ? "w-20" : "w-72"
        )}>
          <div className="p-6 flex items-center gap-3 border-b border-slate-100">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-blue-200">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            {!isSidebarCollapsed && (
              <div className="flex-1 overflow-hidden">
                <h1 className="font-black text-slate-900 truncate">{t.systemName}</h1>
                <h1 className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">{t.country}</h1>
              </div>
            )}
          </div>

          <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
            {isAdmin ? (
              <>
                <SidebarItem icon={LayoutDashboard} label={t.dashboard} active={activeTab === 'Dashboard'} onClick={() => setActiveTab('Dashboard')} />
                <SidebarItem icon={FileText} label={t.elections} active={activeTab === 'Elections'} onClick={() => setActiveTab('Elections')} />
                <SidebarItem icon={PlusCircle} label={t.createelection} active={activeTab === 'Create Election'} onClick={() => setActiveTab('Create Election')} />
                {/* ✅ إصلاح: حذف خاصية active المكررة */}
                <SidebarItem icon={Users} label={t.voterregistry} active={activeTab === 'Voters'} onClick={() => setActiveTab('Voters')} badge={voters.length} />
                <SidebarItem icon={BarChart3} label={t.results} active={activeTab === 'Results'} onClick={() => setActiveTab('Results')} />
                <SidebarItem icon={FileText} label={t.auditlogs} active={activeTab === 'Audit Logs'} onClick={() => setActiveTab('Audit Logs')} badge={auditLogs.length} />
              </>
            ) : (
              <>
                <SidebarItem icon={BarChart3} label={t.results} active={activeTab === 'Results'} onClick={() => setActiveTab('Results')} />
                <SidebarItem icon={Vote} label={t.voting} active={activeTab === 'Voting'} onClick={() => setActiveTab('Voting')} />
              </>
            )}
            <div className="pt-4 mt-4 border-t border-slate-100">
              <SidebarItem icon={SettingsIcon} label={t.settings} active={activeTab === 'Settings'} onClick={() => setActiveTab('Settings')} />
              <SidebarItem icon={Bell} label={t.notifications} active={activeTab === 'Notifications'} onClick={() => setActiveTab('Notifications')} badge={3} />
            </div>
          </div>

          <div className="p-4 border-t border-slate-100">
            <div className={cn("flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100", isSidebarCollapsed && "justify-center")}>
              <img 
                src={user?.photoURL || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop"} 
                className="w-10 h-10 rounded-xl border-2 border-white shadow-sm" alt="Profile"
              />
              {!isSidebarCollapsed && (
                <div className="flex-1 overflow-hidden">
                  <p className="text-sm font-bold text-slate-900 truncate">{user?.displayName}</p>
                  <p className="text-[10px] text-slate-500 font-medium truncate">{t.admin}</p>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden relative">
          <AnimatePresence>
            {toast && (
              <motion.div initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 20 }} exit={{ opacity: 0, y: -50 }}
                className={cn("absolute top-0 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 font-bold text-sm",
                  toast.type === 'success' ? "bg-emerald-600 text-white" : "bg-rose-600 text-white")}
              >
                {toast.type === 'success' ? <ShieldCheck className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                {toast.message}
              </motion.div>
            )}
          </AnimatePresence>

          <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-20">
            <div className="flex items-center gap-4">
              <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
                <ChevronLeft className={cn("w-5 h-5 transition-transform", isSidebarCollapsed && (language === 'ar' ? "rotate-180" : "rotate-0"), !isSidebarCollapsed && (language === 'ar' ? "rotate-0" : "rotate-180"))} />
              </button>
              <h2 className="text-lg font-bold text-slate-900">{t[activeTab.toLowerCase().replace(/\s/g, '')] || activeTab}</h2>
            </div>
            <div className="flex items-center gap-4">
               <button onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')} className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold">{t.language}</button>
               <div className="h-6 w-px bg-slate-200 mx-2" />
               <div className="text-right">
                  <p className="text-xs font-bold text-slate-900">{t.pollingCenter}</p>
                  <p className="text-[10px] text-emerald-600 font-bold">{t.connected}</p>
               </div>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-8">
            <AnimatePresence mode="wait">
              <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                {/* ✅ إصلاح: إضافة جميع الصفحات الناقصة */}
                {activeTab === 'Elections' && (
                  <Elections setActiveTab={setActiveTab} setToast={setToast} language={language} />
                )}
                {activeTab === 'Dashboard' && (
                  <Dashboard onReset={handleResetSystem} onRefresh={handleRefreshData} dbElections={dbElections} setToast={setToast} language={language} />
                )}
                {activeTab === 'Create Election' && (
                  <CreateElection setToast={setToast} language={language} />
                )}
                {activeTab === 'Voters' && (
                  <VoterRegistry setToast={setToast} language={language} voters={voters} searchQuery={voterSearchQuery} setSearchQuery={setVoterSearchQuery} />
                )}
                {activeTab === 'Results' && (
                  <Results isAdmin={isAdmin} setToast={setToast} language={language} />
                )}
                {activeTab === 'Audit Logs' && (
                  <AuditLogs setToast={setToast} language={language} auditLogs={auditLogs} />
                )}
                {activeTab === 'Voting' && (
                  <VotingPage setToast={setToast} language={language} user={user} />
                )}
                {activeTab === 'Settings' && (
                  <Settings 
                    setToast={setToast} 
                    language={language} 
                    user={user}
                    userProfile={userProfile}
                    activeSubTab={activeSettingsSubTab}
                    setActiveSubTab={setActiveSettingsSubTab}
                    isEditingProfile={isEditingProfile}
                    setIsEditingProfile={setIsEditingProfile}
                    editProfileData={editProfileData}
                    setEditProfileData={setEditProfileData}
                    onSaveProfile={handleSaveProfile}
                    onLogout={handleLogout}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  );
}