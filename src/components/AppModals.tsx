import React, { useState } from 'react';
import {
  CheckCircle2,
  Headphones,
  Lock,
  Phone,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { APP_IMAGES } from '../data/mockOrders';
import { AdminProfile } from '../types';
import { QuickFixLogo } from './QuickFixLogo';

interface HotlineModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const HotlineModal: React.FC<HotlineModalProps> = ({ open, onClose, onNotify }) => {
  const [callbackPhone, setCallbackPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleRequestCallback = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = callbackPhone.replace(/\D/g, '');
    if (!/^01[0125][0-9]{8}$/.test(digits)) {
      onNotify('يرجى إدخال رقم هاتف مصري صحيح لطلب معاودة الاتصال.');
      return;
    }
    setSubmitted(true);
    onNotify('تم تسجيل رقمك، سيتواصل معك فريق الطوارئ خلال 10 دقائق.');
    window.setTimeout(() => {
      setSubmitted(false);
      setCallbackPhone('');
      onClose();
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hotline-modal-title"
    >
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl w-full max-w-md p-6 sm:p-7 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة الاتصال المباشر"
          className="absolute left-5 top-5 w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-500"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1D5CFF] flex items-center justify-center mb-4">
          <Headphones className="w-6 h-6" />
        </div>
        <h2 id="hotline-modal-title" className="text-xl font-extrabold text-[#0F172A] mb-1.5">
          خدمة العملاء والطوارئ — مصر
        </h2>
        <p className="text-sm text-slate-600 mb-5">
          فريق كويك فيكس جاهز لاستقبال استفساراتك وتنسيق زيارات الصيانة العاجلة في القاهرة والجيزة.
        </p>

        <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 space-y-3 mb-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">الخط الساخن المختصر</span>
            <a
              href="tel:19000"
              className="text-lg font-extrabold text-[#1D5CFF] font-mono tabular-nums"
              dir="ltr"
            >
              19000
            </a>
          </div>
          <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/70">
            <span className="text-xs font-bold text-slate-500">الهاتف الأرضي المباشر</span>
            <a
              href="tel:+20233445566"
              className="text-sm font-bold text-[#0F172A] font-mono tabular-nums"
              dir="ltr"
            >
              +20 2 3344 5566
            </a>
          </div>
        </div>

        {submitted ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 text-emerald-800 text-sm font-bold">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>تم تسجيل طلب معاودة الاتصال بنجاح!</span>
          </div>
        ) : (
          <form onSubmit={handleRequestCallback} className="space-y-3">
            <label htmlFor="callback-phone" className="block text-xs font-bold text-slate-700">
              أو اترك رقمك لنعاود الاتصال بك فوراً:
            </label>
            <div className="flex gap-2">
              <input
                id="callback-phone"
                type="tel"
                dir="ltr"
                value={callbackPhone}
                onChange={(e) => setCallbackPhone(e.target.value)}
                placeholder="01012345678"
                className="flex-1 rounded-xl bg-[#F8FAFC] border border-slate-200 px-3.5 py-2.5 text-sm font-mono tabular-nums text-right focus:bg-white focus:border-[#1D5CFF]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1D5CFF] hover:bg-[#1546C7] text-white text-xs sm:text-sm font-bold whitespace-nowrap"
              >
                <Phone className="w-4 h-4" />
                <span>اتصل بي</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

interface TermsModalProps {
  open: boolean;
  onClose: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-title"
    >
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl w-full max-w-lg p-6 sm:p-7 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق الشروط والأحكام"
          className="absolute left-5 top-5 w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-500"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 id="terms-modal-title" className="text-xl font-extrabold text-[#0F172A] mb-3">
          الشروط والأحكام وضمان كويك فيكس
        </h2>
        <div className="space-y-3 text-sm text-slate-600 leading-relaxed mb-6">
          <p>
            <strong className="text-[#0F172A]">1. مراجعة وتأكيد الحجز:</strong> إرسال الطلب عبر
            الموقع مجاني تماماً ولا يُعد مؤكداً إلا بعد اتصال فريق العمليات وتحديد الموعد النهائي.
          </p>
          <p>
            <strong className="text-[#0F172A]">2. الشفافية في الأسعار:</strong> الأسعار المعلنة هي
            أسعار تقديرية لبداية الخدمة؛ يتم الاتفاق على التكلفة النهائية مع العميل قبل بدء التنفيذ.
          </p>
          <p>
            <strong className="text-[#0F172A]">3. ضمان الصيانة:</strong> تشمل جميع أعمال الصيانة
            المنفذة من خلال فنيي كويك فيكس ضماناً لمدة 30 يوماً على جودة المصنعية.
          </p>
          <p>
            <strong className="text-[#0F172A]">4. نطاق التغطية:</strong> تتوفر خدماتنا حالياً داخل
            محافظتي القاهرة والجيزة والمدن الجديدة التابعة لهما.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-bold transition-colors"
        >
          فهمت ذلك
        </button>
      </div>
    </div>
  );
};

interface AdminLoginModalProps {
  open: boolean;
  currentAdmin: AdminProfile;
  onClose: () => void;
  onLoginSuccess: (profile: AdminProfile) => void;
}

const PRESET_ADMINS: AdminProfile[] = [
  {
    name: 'سارة أحمد',
    role: 'مسؤولة العمليات',
    email: 'sara.ahmed@quickfix.eg',
    scope: 'نطاق القاهرة والجيزة',
    avatarUrl: APP_IMAGES.adminSara,
  },
  {
    name: 'محمود رضا',
    role: 'مشرف توجيه الفنيين',
    email: 'mahmoud.reda@quickfix.eg',
    scope: 'نطاق القاهرة الجديدة والمعادي',
    avatarUrl: APP_IMAGES.adminSara,
  },
];

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  open,
  currentAdmin,
  onClose,
  onLoginSuccess,
}) => {
  const [selectedEmail, setSelectedEmail] = useState(currentAdmin.email);
  const [password, setPassword] = useState('••••••••••••');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = PRESET_ADMINS.find((a) => a.email === selectedEmail) || PRESET_ADMINS[0];
    onLoginSuccess(chosen);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
    >
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md p-6 sm:p-8 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة تسجيل الدخول"
          className="absolute left-5 top-5 w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-500"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <QuickFixLogo size="sm" />
          <h2 id="admin-login-title" className="text-xl font-extrabold text-[#0F172A] mt-4 mb-1">
            تسجيل دخول مشرفي العمليات
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            محاكاة بوابة دخول المشرفين لإدارة الحجوزات وتأكيد مواعيد الصيانة.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-select" className="block text-xs font-bold text-slate-700 mb-1.5">
              حساب المشرف
            </label>
            <select
              id="admin-select"
              value={selectedEmail}
              onChange={(e) => setSelectedEmail(e.target.value)}
              className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:bg-white focus:border-[#1D5CFF]"
            >
              {PRESET_ADMINS.map((admin) => (
                <option key={admin.email} value={admin.email}>
                  {admin.name} — {admin.role}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="admin-pass" className="block text-xs font-bold text-slate-700 mb-1.5">
              كلمة المرور الإدارية
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 pr-10 pl-4 py-2.5 text-sm focus:bg-white focus:border-[#1D5CFF]"
              />
            </div>
          </div>

          <div className="bg-blue-50/80 border border-blue-100 rounded-xl p-3 flex items-center gap-2.5 text-xs text-blue-900">
            <ShieldCheck className="w-4 h-4 text-[#1D5CFF] shrink-0" />
            <span>جلسة محاكاة آمنة بصلاحيات إدارة ومراجعة الطلبات.</span>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#1D5CFF] hover:bg-[#1546C7] text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors"
          >
            <UserCheck className="w-4 h-4" />
            <span>الدخول إلى لوحة التحكم</span>
          </button>
        </form>
      </div>
    </div>
  );
};
