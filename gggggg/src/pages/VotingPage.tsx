import * as React from 'react';
import { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { 
  Shield, 
  User, 
  Camera, 
  Scan, 
  Fingerprint, 
  Lock, 
  Check, 
  X, 
  Loader2, 
  Trophy,
  AlertCircle,
  FileText
} from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { auth } from '../firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

interface VotingPageProps {
  onVoteComplete: (nationalId: string, localList: string, partyList: string) => void;
}

export const VotingPage = ({ onVoteComplete }: VotingPageProps) => {
  const [step, setStep] = useState(0); 
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(auth.currentUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const [nationalId, setNationalId] = useState('');
  const [idImage, setIdImage] = useState<string | null>(null);
  const [liveFace, setLiveFace] = useState<string | null>(null);
  const [verificationResult, setVerificationResult] = useState<{ score: number, success: boolean } | null>(null);
  const [votingToken, setVotingToken] = useState<string | null>(null);
  const [selectedLocal, setSelectedLocal] = useState<string | null>(null);
  const [selectedLocalCandidates, setSelectedLocalCandidates] = useState<string[]>([]);
  const [selectedParty, setSelectedParty] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVoting, setIsVoting] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const localLists = [
    { 
      id: 'l1', 
      name: 'قائمة الكرامة', 
      candidate: 'خالد المجالي',
      candidateImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
      listImage: 'https://images.unsplash.com/photo-1541872703-74c5e443d1f5?w=800&h=400&fit=crop',
      description: 'رؤية وطنية شاملة تهدف إلى تعزيز التنمية المحلية والعدالة الاجتماعية في دائرتنا.',
      members: 'خالد المجالي، أحمد الخالدي، سارة العبادي',
      candidates: [
        { id: 'c1-1', name: 'خالد المجالي', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop' },
        { id: 'c1-2', name: 'أحمد الخالدي', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop' },
        { id: 'c1-3', name: 'سارة العبادي', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop' },
        { id: 'c1-4', name: 'محمد الحويطات', image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop' }
      ]
    },
    { 
      id: 'l2', 
      name: 'قائمة الاتحاد', 
      candidate: 'فاطمة النسور',
      candidateImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
      listImage: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800&h=400&fit=crop',
      description: 'معاً نبني مستقبلاً أفضل من خلال الابتكار والتعاون المستمر بين كافة أطياف المجتمع.',
      members: 'فاطمة النسور، يوسف إبراهيم، ليلى القضاة',
      candidates: [
        { id: 'c2-1', name: 'فاطمة النسور', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop' },
        { id: 'c2-2', name: 'يوسف إبراهيم', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop' },
        { id: 'c2-3', name: 'ليلى القضاة', image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop' },
        { id: 'c2-4', name: 'عمر الرزاز', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop' }
      ]
    },
    { 
      id: 'l3', 
      name: 'قائمة الوفاء', 
      candidate: 'محمد الزعبي',
      candidateImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
      listImage: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800&h=400&fit=crop',
      description: 'نلتزم بالوفاء بوعودنا تجاه أبناء منطقتنا والعمل الجاد لتحسين الخدمات الأساسية.',
      members: 'محمد الزعبي، ريم خالد، ناصر الفايز',
      candidates: [
        { id: 'c3-1', name: 'محمد الزعبي', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop' },
        { id: 'c3-2', name: 'ريم خالد', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop' },
        { id: 'c3-3', name: 'ناصر الفايز', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop' },
        { id: 'c3-4', name: 'جمال الصرايرة', image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop' }
      ]
    },
  ];

  const parties = [
    { 
      id: 'p1', 
      name: 'حزب التقدم', 
      logo: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=400&fit=crop',
      leader: 'د. سمير الحباشنة',
      description: 'حزب وطني يسعى لتحقيق نهضة اقتصادية شاملة وتعزيز دور الشباب في صنع القرار.',
      color: 'from-blue-500 to-indigo-600'
    },
    { 
      id: 'p2', 
      name: 'حزب إرادة', 
      logo: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=400&fit=crop',
      leader: 'نضال البطاينة',
      description: 'نؤمن بأن الإرادة هي مفتاح التغيير الحقيقي نحو مستقبل ديمقراطي ومزدهر للأردن.',
      color: 'from-emerald-500 to-teal-600'
    },
    { 
      id: 'p3', 
      name: 'حزب الميثاق الوطني', 
      logo: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=400&fit=crop',
      leader: 'محمد المومني',
      description: 'ميثاقنا هو العمل المخلص من أجل رفعة الوطن وحماية مكتسباته التاريخية والوطنية.',
      color: 'from-amber-500 to-orange-600'
    },
    { 
      id: 'p4', 
      name: 'حزب جبهة العمل الإسلامي', 
      logo: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&h=400&fit=crop',
      leader: 'مراد العضايلة',
      description: 'العمل من أجل مجتمع تسوده قيم العدالة والفضيلة المستمدة من تراثنا وهويتنا.',
      color: 'from-green-600 to-emerald-700'
    },
    { 
      id: 'p5', 
      name: 'حزب العمال', 
      logo: 'https://images.unsplash.com/photo-1521791136064-7986c2923216?w=400&h=400&fit=crop',
      leader: 'رولا الحروب',
      description: 'الدفاع عن حقوق العمال وتعزيز العدالة الاقتصادية والاجتماعية لكافة فئات المجتمع.',
      color: 'from-rose-500 to-red-600'
    },
    { 
      id: 'p6', 
      name: 'حزب الأرض', 
      logo: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&h=400&fit=crop',
      leader: 'م. سمير عويس',
      description: 'التركيز على قضايا البيئة والزراعة والتنمية المستدامة في كافة محافظات المملكة.',
      color: 'from-slate-500 to-slate-700'
    },
  ];

  const verifyFace = async () => {
    if (!idImage || !liveFace) return;
    
    setIsVerifying(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      const idImagePart = {
        inlineData: {
          data: idImage.split(',')[1],
          mimeType: "image/jpeg"
        }
      };
      
      const liveFacePart = {
        inlineData: {
          data: liveFace.split(',')[1],
          mimeType: "image/jpeg"
        }
      };

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            parts: [
              idImagePart,
              liveFacePart,
              { text: "Compare the face in the ID card (first image) with the live face capture (second image). Determine if they belong to the same person. Return a JSON object with 'score' (0-100) and 'success' (boolean, true if score >= 90)." }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER, description: "Similarity score from 0 to 100" },
              success: { type: Type.BOOLEAN, description: "True if the faces match with high confidence" },
              reason: { type: Type.STRING, description: "Brief explanation of the result" }
            },
            required: ["score", "success"]
          }
        }
      });

      const result = JSON.parse(response.text || '{}');
      const score = result.score || 0;
      const success = result.success || false;
      
      setVerificationResult({ score, success });
      
      if (success) {
        const token = uuidv4();
        setVotingToken(token);
        setTimeout(() => setStep(4), 2000);
      }
    } catch (error) {
      console.error("Face Verification Error:", error);
      setVerificationResult({ score: 0, success: false });
    } finally {
      setIsVerifying(false);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
    }
  };

  const captureFace = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      setLiveFace(canvas.toDataURL('image/jpeg'));
      
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      
      setStep(3);
      verifyFace();
    }
  };

  const handleFinalVote = async () => {
    if (!selectedLocal || !selectedParty || !nationalId) return;
    setIsVoting(true);
    try {
      await onVoteComplete(nationalId, selectedLocal, selectedParty);
      setStep(8);
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto min-h-[600px] flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Progress Stepper */}
      <div className="flex justify-between items-center mb-12 px-4">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500",
              step === s ? "bg-blue-600 text-white ring-4 ring-blue-100" : 
              step > s ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"
            )}>
              {step > s ? <Check className="w-4 h-4" /> : s + 1}
            </div>
            {s < 8 && (
              <div className={cn(
                "h-1 flex-1 mx-2 rounded-full transition-all duration-500",
                step > s ? "bg-emerald-500" : "bg-slate-200"
              )} />
            )}
          </div>
        ))}
      </div>

      <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div 
              key="step0"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-12 flex flex-col items-center text-center space-y-8 flex-1 justify-center"
            >
              <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center">
                <User className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-slate-900">التحقق من الهوية</h3>
                <p className="text-slate-500">يرجى إدخال الرقم الوطني المكون من 10 خانات</p>
              </div>
              <div className="w-full max-w-xs">
                <input 
                  type="text" 
                  maxLength={10}
                  value={nationalId}
                  onChange={(e) => setNationalId(e.target.value.replace(/\D/g, ''))}
                  placeholder="9XXXXXXXXX"
                  className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-center text-2xl font-mono tracking-[0.5em] focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                />
              </div>
              <button 
                onClick={() => nationalId.length === 10 ? setStep(1) : alert('يرجى إدخال رقم وطني صحيح')}
                className="w-full max-w-xs py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
              >
                استمرار
              </button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-12 flex flex-col items-center text-center space-y-8 flex-1 justify-center"
            >
              <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center">
                <FileText className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-slate-900">تصوير بطاقة الأحوال</h3>
                <p className="text-slate-500">يرجى رفع صورة واضحة للوجه الأمامي لبطاقة الهوية الذكية</p>
              </div>
              
              {idImage ? (
                <div className="relative group">
                  <img src={idImage} className="w-full max-w-sm rounded-2xl border-4 border-blue-100 shadow-lg" alt="ID Card" />
                  <button 
                    onClick={() => setIdImage(null)}
                    className="absolute -top-3 -right-3 w-8 h-8 bg-rose-500 text-white rounded-full flex items-center justify-center shadow-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="w-full max-w-sm aspect-[1.6/1] border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center gap-4 hover:bg-slate-50 hover:border-blue-300 transition-all cursor-pointer group">
                  <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center group-hover:bg-blue-50 group-hover:text-blue-500 transition-all">
                    <Camera className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-bold text-slate-400 group-hover:text-blue-600">اضغط لرفع الصورة</span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => setIdImage(ev.target?.result as string);
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>
              )}

              <div className="flex gap-4 w-full max-w-sm">
                <button 
                  onClick={() => setStep(0)}
                  className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                >
                  رجوع
                </button>
                <button 
                  onClick={() => idImage ? setStep(2) : alert('يرجى رفع صورة الهوية')}
                  className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
                >
                  تأكيد الصورة
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-12 flex flex-col items-center text-center space-y-8 flex-1 justify-center"
            >
              <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center">
                <Scan className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-slate-900">التحقق البيومتري</h3>
                <p className="text-slate-500">يرجى النظر إلى الكاميرا مباشرة للتحقق من مطابقة الوجه</p>
              </div>

              <div className="relative w-full max-w-sm aspect-square rounded-full overflow-hidden border-8 border-slate-100 shadow-2xl bg-slate-900">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover scale-x-[-1]"
                  onCanPlay={() => startCamera()}
                />
                <div className="absolute inset-0 border-[40px] border-slate-900/20 pointer-events-none" />
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-blue-500/50 animate-pulse" />
              </div>

              <button 
                onClick={captureFace}
                className="w-full max-w-sm py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
              >
                <Camera className="w-5 h-5" />
                التقاط صورة الوجه
              </button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-12 flex flex-col items-center text-center space-y-8 flex-1 justify-center"
            >
              <div className="relative">
                <div className="w-32 h-32 rounded-full border-4 border-slate-100 overflow-hidden">
                  <img src={liveFace!} className="w-full h-full object-cover" alt="Live Face" />
                </div>
                {isVerifying ? (
                  <div className="absolute inset-0 bg-blue-600/20 rounded-full flex items-center justify-center">
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                  </div>
                ) : verificationResult?.success ? (
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg border-4 border-white">
                    <Check className="w-6 h-6" />
                  </div>
                ) : (
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-rose-500 text-white rounded-full flex items-center justify-center shadow-lg border-4 border-white">
                    <X className="w-6 h-6" />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-slate-900">
                  {isVerifying ? 'جاري التحقق من الهوية...' : 
                   verificationResult?.success ? 'تم التحقق بنجاح' : 'فشل التحقق'}
                </h3>
                <p className="text-slate-500">
                  {isVerifying ? 'نقوم بمطابقة ملامح الوجه مع قاعدة بيانات الأحوال المدنية' : 
                   verificationResult?.success ? `نسبة التطابق: ${verificationResult.score}%` : 'لم نتمكن من مطابقة الوجه، يرجى المحاولة مرة أخرى'}
                </p>
              </div>

              {!isVerifying && !verificationResult?.success && (
                <button 
                  onClick={() => setStep(2)}
                  className="w-full max-w-xs py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all"
                >
                  إعادة المحاولة
                </button>
              )}
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="p-12 flex flex-col items-center text-center space-y-8 flex-1 justify-center"
            >
              <div className="w-24 h-24 bg-blue-600 text-white rounded-[2rem] flex items-center justify-center shadow-2xl shadow-blue-500/40 animate-bounce">
                <Fingerprint className="w-12 h-12" />
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-black text-slate-900">تم إصدار رمز الاقتراع</h3>
                <p className="text-slate-500">تم توليد رمز فريد ومجهول لضمان سرية وخصوصية صوتك</p>
              </div>
              <div className="p-6 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 font-mono text-xl text-blue-600 break-all max-w-sm">
                {votingToken}
              </div>
              <div className="flex items-center gap-2 text-emerald-600 font-bold bg-emerald-50 px-4 py-2 rounded-full">
                <Shield className="w-4 h-4" />
                <span>مشفر ومحمي بتقنية ZKP</span>
              </div>
              <button 
                onClick={() => setStep(5)}
                className="w-full max-w-xs py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
              >
                الانتقال لورقة الاقتراع
              </button>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div 
              key="step5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-8 space-y-8 flex-1 overflow-y-auto"
            >
              <div className="text-right">
                <h3 className="text-2xl font-bold text-slate-900">أولاً: الدائرة المحلية</h3>
                <p className="text-slate-500">اختر قائمة واحدة من القوائم المترشحة في دائرتك</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {localLists.map((list) => (
                  <button 
                    key={list.id}
                    onClick={() => setSelectedLocal(list.id)}
                    className={cn(
                      "relative flex flex-col text-right rounded-3xl border-2 transition-all duration-300 overflow-hidden group",
                      selectedLocal === list.id ? "border-blue-600 bg-blue-50/30 ring-4 ring-blue-100" : "border-slate-100 hover:border-slate-200 bg-white"
                    )}
                  >
                    <div className="h-32 w-full overflow-hidden">
                      <img src={list.listImage} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={list.name} />
                    </div>
                    <div className="p-6 space-y-4">
                      <div className="flex justify-between items-start">
                        <div className={cn(
                          "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                          selectedLocal === list.id ? "bg-blue-600 border-blue-600" : "border-slate-200"
                        )}>
                          {selectedLocal === list.id && <Check className="w-4 h-4 text-white" />}
                        </div>
                        <h4 className="text-xl font-bold text-slate-900">{list.name}</h4>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{list.description}</p>
                      <div className="flex items-center gap-2 justify-end">
                        <span className="text-xs font-bold text-slate-400">أبرز المترشحين: {list.candidate}</span>
                        <img src={list.candidateImage} className="w-6 h-6 rounded-full object-cover" alt={list.candidate} />
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="sticky bottom-0 pt-8 pb-4 bg-white/80 backdrop-blur-md flex justify-center">
                <button 
                  onClick={() => selectedLocal ? setStep(6) : alert('يرجى اختيار قائمة محلية')}
                  className="w-full max-w-xs py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
                >
                  التالي: القائمة الوطنية
                </button>
              </div>
            </motion.div>
          )}

          {step === 6 && (
            <motion.div 
              key="step6"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-8 space-y-8 flex-1 overflow-y-auto"
            >
              <div className="text-right">
                <h3 className="text-2xl font-bold text-slate-900">ثانياً: القائمة الوطنية (الحزبية)</h3>
                <p className="text-slate-500">اختر حزباً واحداً أو تحالفاً حزبياً على مستوى المملكة</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {parties.map((party) => (
                  <button 
                    key={party.id}
                    onClick={() => setSelectedParty(party.id)}
                    className={cn(
                      "flex flex-col items-center p-6 rounded-3xl border-2 transition-all duration-300 group",
                      selectedParty === party.id ? "border-blue-600 bg-blue-50/30 ring-4 ring-blue-100" : "border-slate-100 hover:border-slate-200 bg-white"
                    )}
                  >
                    <div className={cn(
                      "w-20 h-20 rounded-2xl flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform",
                      party.color.split(' ')[0].replace('from-', 'bg-')
                    )}>
                      <img src={party.logo} className="w-12 h-12 object-contain brightness-0 invert" alt={party.name} />
                    </div>
                    <h4 className="font-bold text-slate-900 mb-1">{party.name}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{party.leader}</p>
                    
                    {selectedParty === party.id && (
                      <div className="mt-4 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="sticky bottom-0 pt-8 pb-4 bg-white/80 backdrop-blur-md flex gap-4 justify-center">
                <button 
                  onClick={() => setStep(5)}
                  className="flex-1 max-w-[160px] py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                >
                  رجوع
                </button>
                <button 
                  onClick={() => selectedParty ? setStep(7) : alert('يرجى اختيار قائمة حزبية')}
                  className="flex-[2] max-w-xs py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
                >
                  مراجعة وتأكيد التصويت
                </button>
              </div>
            </motion.div>
          )}

          {step === 7 && (
            <motion.div 
              key="step7"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="p-12 flex flex-col items-center text-center space-y-8 flex-1 justify-center"
            >
              <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-3xl flex items-center justify-center">
                <Lock className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-slate-900">تأكيد التصويت النهائي</h3>
                <p className="text-slate-500">يرجى مراجعة اختياراتك قبل الإرسال النهائي للبلوكشين</p>
              </div>

              <div className="w-full max-w-md space-y-4">
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-2">اختيارك للدائرة المحلية</p>
                  <p className="text-lg font-bold text-slate-900">{localLists.find(l => l.id === selectedLocal)?.name}</p>
                </div>
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-2">اختيارك للقائمة الوطنية</p>
                  <p className="text-lg font-bold text-slate-900">{parties.find(p => p.id === selectedParty)?.name}</p>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-start gap-3 text-right max-w-md">
                <p className="text-xs text-blue-700 leading-relaxed">
                  بمجرد الضغط على "تأكيد وإرسال"، سيتم تشفير صوتك وإرساله كمعاملة ذرية (Atomic Transaction) غير قابلة للتعديل أو الحذف.
                </p>
                <Shield className="w-5 h-5 text-blue-600 shrink-0" />
              </div>

              <div className="flex gap-4 w-full max-w-md">
                <button 
                  onClick={() => setStep(6)}
                  className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                >
                  تعديل
                </button>
                <button 
                  onClick={handleFinalVote}
                  disabled={isVoting}
                  className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isVoting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                  تأكيد وإرسال الصوت
                </button>
              </div>
            </motion.div>
          )}

          {step === 8 && (
            <motion.div 
              key="step8"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-12 flex flex-col items-center text-center space-y-8 flex-1 justify-center"
            >
              <div className="w-32 h-32 bg-emerald-500 text-white rounded-[3rem] flex items-center justify-center shadow-2xl shadow-emerald-500/40 animate-in zoom-in duration-700">
                <Trophy className="w-16 h-16" />
              </div>
              <div className="space-y-2">
                <h3 className="text-4xl font-black text-slate-900">شكراً لمشاركتك!</h3>
                <p className="text-xl text-slate-500 font-medium">تم تسجيل صوتك بنجاح في البلوكشين</p>
              </div>
              <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-4 w-full max-w-sm">
                <div className="flex justify-between items-center flex-row-reverse">
                  <span className="text-sm text-slate-500">رقم العملية:</span>
                  <span className="text-sm font-mono text-blue-600">0x8a11...9ae7</span>
                </div>
                <div className="flex justify-between items-center flex-row-reverse">
                  <span className="text-sm text-slate-500">رقم الكتلة:</span>
                  <span className="text-sm font-bold text-slate-900">124,562</span>
                </div>
                <div className="flex justify-between items-center flex-row-reverse">
                  <span className="text-sm text-slate-500">الحالة:</span>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full">مؤكد نهائي</span>
                </div>
              </div>
              <p className="text-sm text-slate-400 max-w-xs">
                صوتك أمانة، وقد ساهمت اليوم في رسم مستقبل الأردن الديمقراطي.
              </p>
              <button 
                onClick={() => window.location.reload()}
                className="w-full max-w-xs py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all"
              >
                العودة للرئيسية
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const CheckCircle2 = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
