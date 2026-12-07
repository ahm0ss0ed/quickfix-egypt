import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Headphones,
  Info,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Moon,
  Phone,
  Send,
  ShieldCheck,
  Sun,
  Sunset,
  User,
  Wrench,
} from 'lucide-react';
import { SERVICE_OFFERINGS, TIME_SLOTS } from '../data/mockOrders';
import { saveBookingToSupabase } from '../lib/supabase';
import { Governorate, MaintenanceOrder, ServiceCategory, TimeSlotId } from '../types';
import { QuickFixLogo } from './QuickFixLogo';

interface BookingPageProps {
  initialService?: ServiceCategory;
  onBackHome: () => void;
  onOpenHotline: () => void;
  onOpenAdminWithOrder: (orderId?: string) => void;
  onSubmitOrder: (order: MaintenanceOrder) => void;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  serviceCategory?: string;
  problemDescription?: string;
  address?: string;
  date?: string;
  agreed?: string;
}

const getTomorrowDateStr = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  // Skip Friday (5) by default so user gets a valid weekday
  if (d.getDay() === 5) {
    d.setDate(d.getDate() + 1);
  }
  return d.toISOString().split('T')[0];
};

const formatArabicDate = (isoDate: string) => {
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
};

const formatArabicDateWithWeekday = (isoDate: string) => {
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
};

const inferLocation = (address: string): { city: string; district: string; governorate: Governorate } => {
  const normalized = address.trim();
  const gizaKeywords = ['جيزة', 'الجيزة', 'الدقي', 'المهندسين', 'الهرم', 'فيصل', 'الشيخ زايد', 'زايد', 'أكتوبر', 'اكتوبر'];
  const cairoDistricts = [
    'المعادي',
    'مدينة نصر',
    'التجمع',
    'القاهرة الجديدة',
    'مصر الجديدة',
    'الزمالك',
    'المقطم',
    'الرحاب',
    'مدينتي',
    'الشروق',
    'حلوان',
    'شبرا',
    'القاهرة',
  ];

  for (const kw of gizaKeywords) {
    if (normalized.includes(kw)) {
      return {
        city: 'الجيزة',
        district: kw === 'جيزة' || kw === 'الجيزة' ? 'الجيزة' : kw,
        governorate: 'giza',
      };
    }
  }

  for (const kw of cairoDistricts) {
    if (normalized.includes(kw)) {
      return {
        city: 'القاهرة',
        district: kw === 'القاهرة' ? 'وسط القاهرة' : kw,
        governorate: 'cairo',
      };
    }
  }

  const firstSegment = normalized.split(/[،,]/)[0]?.trim() || 'القاهرة';
  return {
    city: 'القاهرة',
    district: firstSegment.slice(0, 22),
    governorate: 'cairo',
  };
};

const formatEgyptianPhone = (raw: string) => {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 11) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 7)} ${digits.slice(7)}`;
  }
  return raw.trim();
};

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`;
  }
  return (parts[0] || 'عم').slice(0, 2);
};

const SLOT_ICONS: Record<TimeSlotId, React.ReactNode> = {
  morning: <Sun className="w-4 h-4 text-amber-500" />,
  noon: <Sun className="w-4 h-4 text-orange-500" />,
  afternoon: <Sunset className="w-4 h-4 text-sky-600" />,
  evening: <Moon className="w-4 h-4 text-indigo-500" />,
};

export const BookingPage: React.FC<BookingPageProps> = ({
  initialService,
  onBackHome,
  onOpenHotline,
  onOpenAdminWithOrder,
  onSubmitOrder,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceCategory, setServiceCategory] = useState<ServiceCategory | ''>(initialService || '');
  const [problemDescription, setProblemDescription] = useState('');
  const [address, setAddress] = useState('');
  const [visitDate, setVisitDate] = useState(getTomorrowDateStr());
  const [timeSlot, setTimeSlot] = useState<TimeSlotId>('morning');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<MaintenanceOrder | null>(null);
  const [isPreviewConfirmation, setIsPreviewConfirmation] = useState(false);

  useEffect(() => {
    if (initialService) {
      setServiceCategory(initialService);
    }
  }, [initialService]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (fullName.trim().length < 3) {
      nextErrors.fullName = 'يرجى إدخال الاسم بالكامل (3 أحرف على الأقل).';
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (!/^01[0125][0-9]{8}$/.test(cleanPhone)) {
      nextErrors.phone = 'يرجى إدخال رقم هاتف مصري صحيح مكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'صيغة البريد الإلكتروني غير صحيحة.';
    }
    if (!serviceCategory) {
      nextErrors.serviceCategory = 'يرجى اختيار نوع الخدمة المطلوبة.';
    }
    if (problemDescription.trim().length < 10) {
      nextErrors.problemDescription = 'يرجى توضيح تفاصيل المشكلة (10 أحرف على الأقل) لمساعدة الفني.';
    }
    if (address.trim().length < 8) {
      nextErrors.address = 'يرجى كتابة العنوان بالتفصيل (المدينة، الحي، الشارع ورقم العقار).';
    }
    if (!visitDate) {
      nextErrors.date = 'يرجى اختيار تاريخ مناسب للزيارة.';
    } else {
      const todayStr = new Date().toISOString().split('T')[0];
      if (visitDate < todayStr) {
        nextErrors.date = 'لا يمكن اختيار تاريخ سابق لتاريخ اليوم.';
      }
    }
    if (!agreed) {
      nextErrors.agreed = 'يرجى الموافقة على سياسة الخدمة ومراجعة الطلب للمتابعة.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const chosenService = SERVICE_OFFERINGS.find((s) => s.id === serviceCategory)!;
    const chosenSlot = TIME_SLOTS.find((s) => s.id === timeSlot)!;
    const loc = inferLocation(address);
    const randomRef = Math.floor(84921 + Math.random() * 800);

    const newOrder: MaintenanceOrder = {
      id: `#QF-${randomRef}`,
      customerName: fullName.trim(),
      customerInitials: getInitials(fullName),
      customerTag: 'عميل جديد (طلب عبر الموقع)',
      phone: formatEgyptianPhone(phone),
      email: email.trim() || 'غير مسجل',
      district: loc.district,
      city: loc.city,
      governorate: loc.governorate,
      fullAddress: address.trim(),
      serviceCategory: chosenService.id,
      serviceShortLabel: chosenService.title,
      serviceDetailedTitle: chosenService.selectLabel,
      problemDescription: problemDescription.trim(),
      requestedDate: visitDate,
      requestedDateFormatted: formatArabicDate(visitDate),
      timeSlot,
      timeSlotLabel: chosenSlot.rangeAr,
      appointmentFullLabel: `${formatArabicDateWithWeekday(visitDate)} (${chosenSlot.label})`,
      status: 'pending',
      isUrgent: chosenService.id === 'ac',
      adminNotes: 'طلب وارد حديثاً عبر نموذج الموقع الإلكتروني — بانتظار مكالمة التأكيد من فريق العمليات.',
      createdAt: new Date().toISOString(),
    };

    setIsSubmitting(true);
    try {
      await saveBookingToSupabase(newOrder);
      onSubmitOrder(newOrder);
      setIsPreviewConfirmation(false);
      setConfirmedOrder(newOrder);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'حدث خطأ أثناء حفظ طلبك. يرجى المحاولة مرة أخرى.';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePreviewSuccess = () => {
    const chosenService =
      SERVICE_OFFERINGS.find((s) => s.id === serviceCategory) || SERVICE_OFFERINGS[2];
    const chosenSlot = TIME_SLOTS.find((s) => s.id === timeSlot) || TIME_SLOTS[0];
    const sampleOrder: MaintenanceOrder = {
      id: '#QF-84925',
      customerName: fullName.trim() || 'محمد أحمد علي',
      customerInitials: getInitials(fullName.trim() || 'محمد أحمد علي'),
      customerTag: 'معاينة شاشة التأكيد',
      phone: phone.trim() ? formatEgyptianPhone(phone) : '010 1234 5678',
      email: email.trim() || 'mohamed.ali@example.com',
      district: 'مدينة نصر',
      city: 'القاهرة',
      governorate: 'cairo',
      fullAddress:
        address.trim() || 'القاهرة، مدينة نصر، شارع عباس العقاد، عمارة 24، الدور الثالث',
      serviceCategory: chosenService.id,
      serviceShortLabel: chosenService.title,
      serviceDetailedTitle: chosenService.selectLabel,
      problemDescription:
        problemDescription.trim() ||
        'فحص وتنظيف وحدة التكييف السبليت والتأكد من ضغط الفريون قبل الصيف.',
      requestedDate: visitDate,
      requestedDateFormatted: formatArabicDate(visitDate),
      timeSlot: chosenSlot.id,
      timeSlotLabel: chosenSlot.rangeAr,
      appointmentFullLabel: `${formatArabicDateWithWeekday(visitDate)} (${chosenSlot.label})`,
      status: 'pending',
      isUrgent: true,
      adminNotes: '',
      createdAt: new Date().toISOString(),
    };
    setIsPreviewConfirmation(true);
    setConfirmedOrder(sampleOrder);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetForm = () => {
    setConfirmedOrder(null);
    setIsPreviewConfirmation(false);
    setSubmitError(null);
    setFullName('');
    setPhone('');
    setEmail('');
    setProblemDescription('');
    setAddress('');
    setAgreed(false);
    setErrors({});
  };

  const todayMinDate = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-[#0F172A] flex flex-col">
      {/* Clean Booking Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-[#1D5CFF] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </button>

          <QuickFixLogo onClick={onBackHome} size="sm" />

          <button
            type="button"
            onClick={onOpenHotline}
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-[#1D5CFF] transition-colors whitespace-nowrap shrink-0"
          >
            <Headphones className="w-4 h-4 text-[#1D5CFF]" />
            <span>
              المساعدة: <span className="font-mono tabular-nums">19000</span>
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 py-8 sm:py-12 px-4 sm:px-6">
        <div className="max-w-[780px] mx-auto">
          {confirmedOrder ? (
            /* Confirmation Screen */
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-10">
              <div className="text-center max-w-lg mx-auto mb-8">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                {isPreviewConfirmation && (
                  <p className="text-xs font-bold text-[#1D5CFF] mb-2">
                    وضع معاينة شاشة التأكيد التفاعلية
                  </p>
                )}
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mb-2">
                  تم استلام وحفظ طلب الصيانة بنجاح
                </h1>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  شكراً لتواصلك مع كويك فيكس. تم تسجيل طلبك بنجاح وهو الآن{' '}
                  <strong className="text-amber-700">قيد المراجعة الإدارية</strong> وسيتصل بك
                  أحد مسؤولي العمليات خلال ساعتي عمل لتأكيد الموعد النهائي والتكلفة.
                </p>
              </div>

              {/* Order Reference Highlight */}
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs font-semibold text-slate-500">الرقم المرجعي للطلب</p>
                  <p
                    className="text-2xl font-extrabold text-[#1D5CFF] font-mono tabular-nums mt-0.5"
                    dir="ltr"
                  >
                    {confirmedOrder.id}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 self-start sm:self-center">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>الحالة الحالية: قيد المراجعة</span>
                </div>
              </div>

              {/* Order Summary Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-8">
                <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-4">
                  <p className="text-xs font-semibold text-slate-500 mb-1">بيانات العميل</p>
                  <p className="font-bold text-[#0F172A]">{confirmedOrder.customerName}</p>
                  <p className="text-xs text-slate-600 font-mono tabular-nums mt-1" dir="ltr">
                    {confirmedOrder.phone}
                  </p>
                </div>
                <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-4">
                  <p className="text-xs font-semibold text-slate-500 mb-1">الخدمة المطلوبة</p>
                  <p className="font-bold text-[#0F172A]">{confirmedOrder.serviceDetailedTitle}</p>
                  <p className="text-xs text-slate-600 mt-1">{confirmedOrder.appointmentFullLabel}</p>
                </div>
                <div className="sm:col-span-2 bg-slate-50/70 border border-slate-200/70 rounded-xl p-4">
                  <p className="text-xs font-semibold text-slate-500 mb-1">العنوان المسجل</p>
                  <p className="font-semibold text-[#0F172A]">{confirmedOrder.fullAddress}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {!isPreviewConfirmation && (
                  <button
                    type="button"
                    onClick={() => onOpenAdminWithOrder(confirmedOrder.id)}
                    className="px-6 py-3 rounded-xl bg-[#1D5CFF] hover:bg-[#1546C7] text-white text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    معاينة الطلب في لوحة الإدارة
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] text-sm font-bold transition-colors whitespace-nowrap"
                >
                  {isPreviewConfirmation ? 'العودة إلى نموذج الحجز' : 'تقديم طلب صيانة جديد'}
                </button>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="px-6 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-bold transition-colors whitespace-nowrap"
                >
                  العودة للرئيسية
                </button>
              </div>
            </div>
          ) : (
            /* Booking Form View */
            <>
              {/* Context Header */}
              <div className="mb-6">
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-slate-500 mb-3">
                  <button
                    type="button"
                    onClick={onBackHome}
                    className="inline-flex items-center gap-1.5 hover:text-[#1D5CFF] transition-colors"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                    <span>العودة للرئيسية</span>
                  </button>
                  <span className="text-[#1D5CFF] font-bold">
                    خدمة معتمدة داخل القاهرة والجيزة
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mb-2">
                  طلب خدمة صيانة منزلية
                </h1>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  املأ النموذج التالي لتقديم طلب الصيانة. سيقوم فريق QuickFix بمراجعة طلبك والتواصل
                  معك هاتفياً لتأكيد التفاصيل والموعد النهائي والتكلفة التقديرية.
                </p>
              </div>

              {/* Amber Review Notice */}
              <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 mb-7">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <Info className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h2 className="text-sm font-extrabold text-[#92400E]">
                      تنويه هام بشأن تأكيد الحجز
                    </h2>
                    <span className="text-xs font-bold text-amber-700">· قيد المراجعة</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#92400E]/90 leading-relaxed">
                    تقديم الطلب لا يعني تأكيده فوراً. تخضع جميع الطلبات لمراجعة فريق العمل للتأكد من
                    توفر الفنيين والقطع المطلوبة، وسنتصل بك هاتفياً لتأكيد الموعد النهائي وتكلفة
                    الفحص.
                  </p>
                </div>
              </div>

              {/* Main Elevated Form Container */}
              <form
                onSubmit={handleSubmit}
                noValidate
                className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-8 space-y-8"
              >
                {/* Step 1: Customer Information */}
                <section aria-labelledby="step-1-heading" className="space-y-5">
                  <div className="flex items-center justify-between gap-4 bg-[#F8FAFC] border border-slate-200/70 rounded-xl px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <User className="w-5 h-5 text-[#1D5CFF]" />
                      <h2 id="step-1-heading" className="text-base font-extrabold text-[#0F172A]">
                        بيانات العميل
                      </h2>
                    </div>
                    <span className="text-xs font-bold text-slate-500">الخطوة 1 من 3</span>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-fullname"
                      className="block text-sm font-bold text-slate-800 mb-2"
                    >
                      الاسم بالكامل <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="booking-fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      placeholder="مثال: محمد أحمد علي"
                      className={`w-full rounded-xl bg-[#F8FAFC] border px-4 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:bg-white ${
                        errors.fullName
                          ? 'border-rose-400 focus:border-rose-500'
                          : 'border-slate-200 focus:border-[#1D5CFF]'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.fullName}</span>
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-sm font-bold text-slate-800 mb-2"
                      >
                        رقم الهاتف (المحمول) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="booking-phone"
                          type="tel"
                          dir="ltr"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                          }}
                          placeholder="01012345678"
                          className={`w-full rounded-xl bg-[#F8FAFC] border pr-10 pl-4 py-3 text-sm font-mono tabular-nums text-right text-[#0F172A] placeholder:text-slate-400 transition-colors focus:bg-white ${
                            errors.phone
                              ? 'border-rose-400 focus:border-rose-500'
                              : 'border-slate-200 focus:border-[#1D5CFF]'
                          }`}
                        />
                      </div>
                      {errors.phone ? (
                        <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-start gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{errors.phone}</span>
                        </p>
                      ) : (
                        <p className="mt-1.5 text-[11px] text-slate-500">
                          يرجى إدخال رقم هاتف مصري صحيح يبدأ بـ 010 أو 011 أو 012 أو 015
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-email"
                        className="block text-sm font-bold text-slate-800 mb-2"
                      >
                        البريد الإلكتروني <span className="text-xs font-normal text-slate-400">(اختياري)</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="booking-email"
                          type="email"
                          dir="ltr"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                          }}
                          placeholder="name@example.com"
                          className={`w-full rounded-xl bg-[#F8FAFC] border pl-10 pr-4 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:bg-white ${
                            errors.email
                              ? 'border-rose-400 focus:border-rose-500'
                              : 'border-slate-200 focus:border-[#1D5CFF]'
                          }`}
                        />
                      </div>
                      {errors.email && (
                        <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.email}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </section>

                {/* Step 2: Maintenance Details */}
                <section aria-labelledby="step-2-heading" className="space-y-5">
                  <div className="flex items-center justify-between gap-4 bg-[#F8FAFC] border border-slate-200/70 rounded-xl px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Wrench className="w-5 h-5 text-[#1D5CFF]" />
                      <h2 id="step-2-heading" className="text-base font-extrabold text-[#0F172A]">
                        تفاصيل الصيانة
                      </h2>
                    </div>
                    <span className="text-xs font-bold text-slate-500">الخطوة 2 من 3</span>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-service"
                      className="block text-sm font-bold text-slate-800 mb-2"
                    >
                      نوع الخدمة المطلوبة <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="booking-service"
                      value={serviceCategory}
                      onChange={(e) => {
                        setServiceCategory(e.target.value as ServiceCategory | '');
                        if (errors.serviceCategory) {
                          setErrors((prev) => ({ ...prev, serviceCategory: undefined }));
                        }
                      }}
                      className={`w-full rounded-xl bg-[#F8FAFC] border px-4 py-3 text-sm font-semibold text-[#0F172A] transition-colors focus:bg-white ${
                        errors.serviceCategory
                          ? 'border-rose-400 focus:border-rose-500'
                          : 'border-slate-200 focus:border-[#1D5CFF]'
                      }`}
                    >
                      <option value="">اختر الخدمة من القائمة...</option>
                      {SERVICE_OFFERINGS.map((service) => (
                        <option key={service.id} value={service.id}>
                          {service.selectLabel} — تبدأ من {service.startingPrice} ج.م
                        </option>
                      ))}
                    </select>
                    {errors.serviceCategory && (
                      <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.serviceCategory}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <label
                        htmlFor="booking-description"
                        className="text-sm font-bold text-slate-800"
                      >
                        وصف المشكلة بالتفصيل <span className="text-rose-500">*</span>
                      </label>
                      <span className="text-[11px] font-medium text-slate-400">
                        ساعدنا في تحضير الأدوات المناسبة
                      </span>
                    </div>
                    <textarea
                      id="booking-description"
                      rows={4}
                      value={problemDescription}
                      onChange={(e) => {
                        setProblemDescription(e.target.value);
                        if (errors.problemDescription) {
                          setErrors((prev) => ({ ...prev, problemDescription: undefined }));
                        }
                      }}
                      placeholder="يرجى كتابة تفاصيل العطل بوضوح، مثل مكان المشكلة والأعراض الملاحظة (مثال: تسريب مياه أسفل حوض المطبخ عند تشغيل الصنبور)..."
                      className={`w-full rounded-xl bg-[#F8FAFC] border px-4 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 leading-relaxed transition-colors focus:bg-white ${
                        errors.problemDescription
                          ? 'border-rose-400 focus:border-rose-500'
                          : 'border-slate-200 focus:border-[#1D5CFF]'
                      }`}
                    />
                    {errors.problemDescription && (
                      <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.problemDescription}</span>
                      </p>
                    )}
                  </div>
                </section>

                {/* Step 3: Address & Preferred Appointment */}
                <section aria-labelledby="step-3-heading" className="space-y-5">
                  <div className="flex items-center justify-between gap-4 bg-[#F8FAFC] border border-slate-200/70 rounded-xl px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-5 h-5 text-[#1D5CFF]" />
                      <h2 id="step-3-heading" className="text-base font-extrabold text-[#0F172A]">
                        العنوان وتفضيل الموعد
                      </h2>
                    </div>
                    <span className="text-xs font-bold text-slate-500">الخطوة 3 من 3</span>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-address"
                      className="block text-sm font-bold text-slate-800 mb-2"
                    >
                      العنوان بالتفصيل <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="booking-address"
                        type="text"
                        value={address}
                        onChange={(e) => {
                          setAddress(e.target.value);
                          if (errors.address) setErrors((prev) => ({ ...prev, address: undefined }));
                        }}
                        placeholder="المدينة، المنطقة/الحي، اسم الشارع، رقم العقار والشقة (مثال: القاهرة، مدينة نصر، شارع عباس العقاد...)"
                        className={`w-full rounded-xl bg-[#F8FAFC] border pl-10 pr-4 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:bg-white ${
                          errors.address
                            ? 'border-rose-400 focus:border-rose-500'
                            : 'border-slate-200 focus:border-[#1D5CFF]'
                        }`}
                      />
                    </div>
                    {errors.address && (
                      <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.address}</span>
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
                    <div>
                      <label
                        htmlFor="booking-date"
                        className="block text-sm font-bold text-slate-800 mb-2"
                      >
                        التاريخ المناسب للزيارة <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="booking-date"
                          type="date"
                          min={todayMinDate}
                          value={visitDate}
                          onChange={(e) => {
                            setVisitDate(e.target.value);
                            if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                          }}
                          className={`w-full rounded-xl bg-[#F8FAFC] border px-4 py-3 text-sm font-mono tabular-nums text-[#0F172A] transition-colors focus:bg-white ${
                            errors.date
                              ? 'border-rose-400 focus:border-rose-500'
                              : 'border-slate-200 focus:border-[#1D5CFF]'
                          }`}
                        />
                      </div>
                      {errors.date ? (
                        <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.date}</span>
                        </p>
                      ) : (
                        <p className="mt-1.5 text-[11px] text-slate-500">
                          لا يمكن اختيار تاريخ سابق أو عطلات أسبوعية رسمية
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="text-sm font-bold text-slate-800 mb-1">
                        الفترة الزمنية المفضلة <span className="text-rose-500">*</span>
                      </p>
                      <p className="text-xs text-slate-500">اختر التوقيت الأنسب لجدولك اليومي:</p>
                    </div>
                  </div>

                  {/* 4 Selectable Time Slot Cards */}
                  <div
                    role="radiogroup"
                    aria-label="الفترة الزمنية المفضلة"
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
                  >
                    {TIME_SLOTS.map((slot) => {
                      const active = timeSlot === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setTimeSlot(slot.id)}
                          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-right transition-all ${
                            active
                              ? 'bg-[#EFF6FF] border-[#1D5CFF] ring-1 ring-[#1D5CFF]/30'
                              : 'bg-[#F8FAFC] border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                active ? 'border-[#1D5CFF]' : 'border-slate-300'
                              }`}
                            >
                              {active && <span className="w-2 h-2 rounded-full bg-[#1D5CFF]" />}
                            </span>
                            <div>
                              <p className="text-sm font-extrabold text-[#0F172A]">{slot.label}</p>
                              <p
                                className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5"
                                dir="ltr"
                              >
                                {slot.rangeEn}
                              </p>
                            </div>
                          </div>
                          <div className="shrink-0">{SLOT_ICONS[slot.id]}</div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Terms Agreement */}
                <div className="pt-2">
                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => {
                        setAgreed(e.target.checked);
                        if (errors.agreed) setErrors((prev) => ({ ...prev, agreed: undefined }));
                      }}
                      className="mt-1 w-4 h-4 rounded border-slate-300 text-[#1D5CFF] focus:ring-[#1D5CFF]"
                    />
                    <span className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      أقر بأنني قمت بمراجعة البيانات وأوافق على سياسة الخدمة ومراجعة الطلب من قبل
                      الإدارة لتأكيد الموعد والتسعيرة قبل البدء في التنفيذ.
                    </span>
                  </label>
                  {errors.agreed && (
                    <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.agreed}</span>
                    </p>
                  )}
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-rose-700 text-xs sm:text-sm font-semibold"
                  >
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold mb-0.5">تعذر إرسال الطلب</p>
                      <p>{submitError}</p>
                    </div>
                  </div>
                )}

                {/* Primary Submit CTA */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 rounded-xl bg-[#1D5CFF] hover:bg-[#1546C7] disabled:opacity-60 disabled:cursor-not-allowed text-white font-extrabold text-sm sm:text-base shadow-sm flex items-center justify-center gap-2.5 transition-colors"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>جاري حفظ وإرسال طلب الصيانة...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>إرسال طلب الصيانة الآن</span>
                    </>
                  )}
                </button>

                {/* Quiet Trust Bar */}
                <div className="pt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] sm:text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>بياناتك مشفرة ومحمية بالكامل</span>
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline text-slate-300">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#1D5CFF]" />
                    <span>استجابة وتأكيد خلال ساعتي عمل</span>
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline text-slate-300">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-600" />
                    <span>الدفع بعد إتمام الصيانة والمعاينة</span>
                  </span>
                </div>
              </form>

              {/* Interactive Confirmation State Preview Control (matches Screen 2 bottom bar) */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-xs text-slate-500">
                <span>معاينة تفاعلية لحالات النموذج:</span>
                <button
                  type="button"
                  onClick={handlePreviewSuccess}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#1D5CFF] text-[#1D5CFF] font-bold transition-colors whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>عرض شاشة النجاح (Confirmation)</span>
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};
