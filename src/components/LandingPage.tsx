import React, { useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  Hammer,
  Headphones,
  Info,
  Mail,
  MapPin,
  Menu,
  PaintRoller,
  Phone,
  PhoneCall,
  ShieldCheck,
  Snowflake,
  Star,
  Tag,
  UserCheck,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { APP_IMAGES, SERVICE_OFFERINGS } from '../data/mockOrders';
import { AdminProfile, ServiceCategory } from '../types';
import { QuickFixLogo } from './QuickFixLogo';
import { SafeImage } from './SafeImage';

interface LandingPageProps {
  adminProfile: AdminProfile;
  onStartBooking: (service?: ServiceCategory) => void;
  onOpenAdmin: () => void;
  onOpenHotline: () => void;
  onOpenTerms: () => void;
}

const SERVICE_ICON_MAP: Record<ServiceCategory, React.ReactNode> = {
  plumbing: <Wrench className="w-5 h-5" />,
  electrical: <Zap className="w-5 h-5" />,
  ac: <Snowflake className="w-5 h-5" />,
  painting: <PaintRoller className="w-5 h-5" />,
  general: <Hammer className="w-5 h-5" />,
};

const TESTIMONIALS = [
  {
    quote:
      '«خدمة التكييف كانت ممتازة جداً، وصل الفني في الموعد المحدد تماماً وقام بفحص الجهاز وحل مشكلة التسريب باحترافية وأمانة تامة.»',
    name: 'م. أحمد عثمان',
    location: 'التجمع الخامس، القاهرة الجديدة',
    initials: 'أع',
  },
  {
    quote:
      '«أفضل تجربة لصيانة السباكة في المنزل! تنظيم رائع وسرعة في مراجعة الطلب والتواصل معي لتأكيد التفاصيل بدقة متناهية.»',
    name: 'د. مي عبد العزيز',
    location: 'المعادي، القاهرة',
    initials: 'مع',
  },
  {
    quote:
      '«سهولة الحجز وسرعة الاستجابة فاجأتني! صيانة الكهرباء تمت بنظافة ودقة عالية، والأسعار كانت واضحة ومعقولة بدون أي مبالغة.»',
    name: 'أ. طارق الشناوي',
    location: 'الشيخ زايد، الجيزة',
    initials: 'طش',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  adminProfile,
  onStartBooking,
  onOpenAdmin,
  onOpenHotline,
  onOpenTerms,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const standardServices = SERVICE_OFFERINGS.filter((s) => !s.wide);
  const wideService = SERVICE_OFFERINGS.find((s) => s.wide);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Sticky Top Navigation Bar (3-zone contract) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <QuickFixLogo onClick={() => scrollToSection('hero-top')} />

          {/* Zone 2: 4 single-line nav links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600"
          >
            <button
              type="button"
              onClick={() => scrollToSection('hero-top')}
              className="text-[#1D5CFF] hover:text-[#1546C7] transition-colors whitespace-nowrap shrink-0"
            >
              الرئيسية
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('services')}
              className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0"
            >
              خدماتنا
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('why-us')}
              className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0"
            >
              من نحن
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact-cta')}
              className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0"
            >
              تواصل معنا
            </button>
          </nav>

          {/* Zone 3: Primary CTA + Admin Portal Avatar Shortcut */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onStartBooking()}
              className="px-5 py-2.5 rounded-xl bg-[#1D5CFF] hover:bg-[#1546C7] text-white text-sm font-bold shadow-sm transition-colors whitespace-nowrap shrink-0"
            >
              احجز خدمة
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              title={`الدخول إلى لوحة إدارة العمليات (${adminProfile.name})`}
              aria-label="فتح لوحة التحكم وإدارة الطلبات"
              className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-slate-200 hover:border-[#1D5CFF] transition-colors shrink-0"
            >
              <SafeImage
                src={adminProfile.avatarUrl}
                alt={adminProfile.name}
                className="w-full h-full object-cover"
              />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="فتح القائمة"
              className="md:hidden w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 px-6 py-4 flex flex-col gap-3 text-sm font-semibold text-slate-700">
            <button
              type="button"
              onClick={() => scrollToSection('hero-top')}
              className="text-right py-2 text-[#1D5CFF]"
            >
              الرئيسية
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('services')}
              className="text-right py-2 hover:text-[#1D5CFF]"
            >
              خدماتنا
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('why-us')}
              className="text-right py-2 hover:text-[#1D5CFF]"
            >
              من نحن
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact-cta')}
              className="text-right py-2 hover:text-[#1D5CFF]"
            >
              تواصل معنا
            </button>
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="w-full text-right py-2 text-slate-600 hover:text-[#1D5CFF]"
              >
                بوابة إدارة الطلبات (للمشرفين)
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section
          id="hero-top"
          className="relative overflow-hidden bg-gradient-to-b from-[#F1F5FE] via-[#F8FAFC] to-[#F8FAFC] pt-12 pb-16 lg:pt-16 lg:pb-24"
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Right Column: Hero Text & Actions */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs sm:text-sm font-bold text-[#1D5CFF] mb-4">
                  المنصة الأولى المعتمدة لخدمات صيانة المنازل في مصر
                </p>

                <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-extrabold leading-[1.2] tracking-tight text-[#0F172A] [text-wrap:balance] mb-5">
                  صيانة منزلك أصبحت أسهل مع{' '}
                  <span className="text-[#1D5CFF]" dir="ltr">
                    QuickFix
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                  منصتك الموثوقة لطلب خدمات الصيانة المنزلية في مصر بكل سهولة وسرعة. اختر الخدمة
                  وحدد الموعد المناسب، وسيتواصل معك فريقنا لتأكيد كافة التفاصيل بدون تعقيدات.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 mb-10">
                  <button
                    type="button"
                    onClick={() => onStartBooking()}
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#1D5CFF] hover:bg-[#1546C7] text-white text-sm sm:text-base font-bold shadow-sm transition-colors whitespace-nowrap shrink-0"
                  >
                    <CalendarCheck className="w-5 h-5" />
                    <span>اطلب خدمة الآن</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('services')}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-sm sm:text-base font-bold transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>استكشف الخدمات</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>

                {/* Hero Trust Strip */}
                <div className="pt-7 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#1D5CFF] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">فنيون معتمدون</p>
                      <p className="text-xs text-slate-500 mt-0.5">فحص أمان وتوثيق كامل</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#1D5CFF] flex items-center justify-center shrink-0">
                      <Tag className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">أسعار تقديرية واضحة</p>
                      <p className="text-xs text-slate-500 mt-0.5">بدون تكاليف خفية</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#1D5CFF] flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">استجابة سريعة</p>
                      <p className="text-xs text-slate-500 mt-0.5">متابعة إدارية لحظية</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Left Column: Hero Showcase Card */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <div className="relative bg-white p-4 rounded-3xl border border-slate-200/80 shadow-sm">
                  <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-100">
                    <SafeImage
                      src={APP_IMAGES.heroTechnician}
                      alt="فني صيانة تكييف معتمد من كويك فيكس داخل شقة حديثة في القاهرة"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Completed Job Strip */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 px-2 pb-1">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">صيانة دورية للتكييف</p>
                        <p className="text-xs text-slate-500">القاهرة الجديدة · ضمان 30 يوماً</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2">
                      <div className="w-8 h-8 rounded-lg bg-[#1D5CFF] text-white flex items-center justify-center shrink-0">
                        <Star className="w-4 h-4 fill-white" />
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-[#0F172A] tabular-nums" dir="ltr">
                          4.9 / 5
                        </p>
                        <p className="text-[11px] text-slate-500">تقييم أكثر من 2,400 أسرة في مصر</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Services Bento Section */}
        <section id="services" className="py-16 lg:py-24 bg-white border-t border-slate-100">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-bold text-[#1D5CFF] mb-2">تغطية شاملة لكل احتياجاتك</p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                  خدماتنا المميزة
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
                  نقدم حلول صيانة متكاملة تلبي كافة احتياجات منزلك في القاهرة والجيزة بأسعار تقديرية
                  شفافة وضمان الجودة.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onStartBooking('general')}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#1D5CFF] hover:text-[#1546C7] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
              >
                <span>طلب صيانة مخصصة</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Asymmetric Bento Grid: 3 cols top, 1 + 2 cols bottom */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {standardServices.slice(0, 3).map((service) => (
                <article
                  key={service.id}
                  className="group bg-[#F8FAFC] hover:bg-white rounded-2xl border border-slate-200/90 hover:border-[#1D5CFF]/40 p-6 flex flex-col justify-between transition-all duration-200"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#1D5CFF] flex items-center justify-center shrink-0">
                        {SERVICE_ICON_MAP[service.id]}
                      </div>
                      <span className="text-xs font-bold text-slate-600 tabular-nums">
                        تبدأ من {service.startingPrice} ج.م
                      </span>
                    </div>
                    <h3 className="text-xl font-extrabold text-[#0F172A] mb-2.5">{service.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-6">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200/70 flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-500">{service.benefitText}</span>
                    <button
                      type="button"
                      onClick={() => onStartBooking(service.id)}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D5CFF] hover:text-[#1546C7] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>طلب الخدمة</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}

              {/* 4th Card: Painting (1 col) */}
              {standardServices[3] && (
                <article className="group bg-[#F8FAFC] hover:bg-white rounded-2xl border border-slate-200/90 hover:border-[#1D5CFF]/40 p-6 flex flex-col justify-between transition-all duration-200">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#1D5CFF] flex items-center justify-center shrink-0">
                        {SERVICE_ICON_MAP[standardServices[3].id]}
                      </div>
                      <span className="text-xs font-bold text-slate-600 tabular-nums">
                        تبدأ من {standardServices[3].startingPrice} ج.م
                      </span>
                    </div>
                    <h3 className="text-xl font-extrabold text-[#0F172A] mb-2.5">
                      {standardServices[3].title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-6">
                      {standardServices[3].description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200/70 flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-500">
                      {standardServices[3].benefitText}
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartBooking(standardServices[3].id)}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D5CFF] hover:text-[#1546C7] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>طلب الخدمة</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              )}

              {/* 5th Card: General Maintenance & Carpentry (2 cols wide with workbench photo) */}
              {wideService && (
                <article className="md:col-span-2 bg-[#F8FAFC] hover:bg-white rounded-2xl border border-slate-200/90 hover:border-[#1D5CFF]/40 p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-stretch transition-all duration-200">
                  <div className="sm:col-span-7 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#1D5CFF] flex items-center justify-center shrink-0">
                          {SERVICE_ICON_MAP[wideService.id]}
                        </div>
                        <span className="text-xs font-bold text-slate-600 tabular-nums">
                          تبدأ من {wideService.startingPrice} ج.م
                        </span>
                      </div>
                      <h3 className="text-xl font-extrabold text-[#0F172A] mb-2.5">
                        {wideService.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed mb-6">
                        {wideService.description}
                      </p>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => onStartBooking(wideService.id)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D5CFF] hover:bg-[#1546C7] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>طلب خدمة الصيانة العامة</span>
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="sm:col-span-5 rounded-xl overflow-hidden bg-slate-200 min-h-[190px]">
                    <SafeImage
                      src={APP_IMAGES.carpentryTools}
                      alt="أدوات النجارة والصيانة العامة المعتمدة من كويك فيكس"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </article>
              )}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-16 lg:py-24 bg-[#F8FAFC] border-t border-slate-200/60">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-bold text-[#1D5CFF] mb-2">خطوات بسيطة ومباشرة</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                كيف يعمل{' '}
                <span dir="ltr" className="inline-block">
                  QuickFix؟
                </span>
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2.5">
                صممنا عملية الحجز لتكون سريعة ومنظمة في 3 خطوات سهلة لا تستغرق أكثر من دقيقة واحدة
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  num: '1',
                  badgeClass: 'bg-[#1D5CFF] text-white',
                  icon: <Wrench className="w-5 h-5 text-[#1D5CFF]" />,
                  title: 'اختر الخدمة',
                  body: 'تصفح باقة خدماتنا المتنوعة في السباكة أو الكهرباء أو التكييف، وحدد نوع المشكلة التي تحتاج لإصلاحها بدقة.',
                },
                {
                  num: '2',
                  badgeClass: 'bg-[#0F172A] text-white',
                  icon: <ClipboardList className="w-5 h-5 text-[#0F172A]" />,
                  title: 'أرسل طلبك',
                  body: 'املأ نموذج الحجز البسيط ببياناتك وعنوانك والوقت واليوم المفضل لديك، وستحصل على رقم طلب مرجعي فريد.',
                },
                {
                  num: '3',
                  badgeClass: 'bg-[#1D5CFF] text-white',
                  icon: <PhoneCall className="w-5 h-5 text-[#1D5CFF]" />,
                  title: 'انتظر تأكيد الإدارة',
                  body: 'يقوم فريق خدمة العملاء بمراجعة طلبك والتواصل معك فوراً لتأكيد الموعد النهائي وتكلفة الزيارة وإرسال الفني.',
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="bg-white rounded-2xl border border-slate-200/80 p-7 text-center flex flex-col items-center"
                >
                  <div
                    className={`w-11 h-11 rounded-xl ${step.badgeClass} font-extrabold text-base flex items-center justify-center mb-4 tabular-nums`}
                  >
                    {step.num}
                  </div>
                  <div className="mb-3">{step.icon}</div>
                  <h3 className="text-lg font-extrabold text-[#0F172A] mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.body}</p>
                </div>
              ))}
            </div>

            {/* Warm Review Notice */}
            <div className="mt-8 max-w-3xl mx-auto bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl px-5 py-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-[#92400E] leading-relaxed">
                <strong className="font-bold">ملاحظة هامة:</strong> إرسال الطلب مجاني ولا يتطلب
                دفعاً إلكترونياً مسبقاً. يخضع كل طلب لمراجعة المشرف لضمان توفير الفني الأنسب
                لاحتياجك.
              </p>
            </div>
          </div>
        </section>

        {/* Why Trust Us Section */}
        <section id="why-us" className="py-16 lg:py-24 bg-white border-t border-slate-100">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Right Column: Value Props */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-bold text-[#1D5CFF] mb-2">معايير احترافية صارمة</p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight [text-wrap:balance] mb-3">
                  لماذا يثق بنا عملاؤنا في القاهرة والجيزة؟
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-8">
                  نتجاوز الفوضى المعتادة في صيانة المنازل لنمنحك تجربة منضبطة، آمنة ومبنية على
                  الشفافية التامة.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {[
                    {
                      icon: <Clock className="w-5 h-5 text-[#1D5CFF]" />,
                      title: 'سهولة وسرعة التقديم',
                      desc: 'لا داعي للمكالمات المتكررة؛ طلبك جاهز ومسجل لدينا في دقيقة واحدة فقط من أي جهاز.',
                    },
                    {
                      icon: <Wrench className="w-5 h-5 text-[#1D5CFF]" />,
                      title: 'خدمات شاملة ومتنوعة',
                      desc: 'جميع تخصصات صيانة المنزل والتشطيب تحت مظلة واحدة بمعايير عمل موحدة.',
                    },
                    {
                      icon: <CalendarCheck className="w-5 h-5 text-[#1D5CFF]" />,
                      title: 'تنظيم مواعيد احترافي',
                      desc: 'نلتزم بالموعد المعتمد مع العميل ونوفر جدولة دقيقة لتفادي إهدار وقتك الثمين.',
                    },
                    {
                      icon: <UserCheck className="w-5 h-5 text-[#1D5CFF]" />,
                      title: 'متابعة إدارية مباشرة',
                      desc: 'فريق إداري متخصص يتابع الطلب من لحظة الحجز وحتى إنهاء الصيانة وضمانك الكامل.',
                    },
                  ].map((item) => (
                    <div key={item.title} className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                        {item.icon}
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] mb-1">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Left Column: Operations Photo + Quantitative Proof */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-4">
                <div className="rounded-2xl overflow-hidden border border-slate-200/80 aspect-[16/10] bg-slate-100">
                  <SafeImage
                    src={APP_IMAGES.operationsTeam}
                    alt="فريق تنسيق العمليات وخدمة العملاء في كويك فيكس القاهرة"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#EFF6FF] border border-blue-100 rounded-2xl p-5 text-center">
                    <p className="text-3xl font-extrabold text-[#1D5CFF] tabular-nums">98%</p>
                    <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">
                      نسبة الالتزام بالمواعيد المحددة
                    </p>
                  </div>
                  <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 text-center">
                    <p className="text-3xl font-extrabold text-[#0F172A] tabular-nums">15 دقيقة</p>
                    <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">
                      متوسط زمن مراجعة الطلب الجديد
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-16 lg:py-24 bg-[#F8FAFC] border-t border-slate-200/60">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-bold text-[#1D5CFF] mb-2">تجارب حقيقية</p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                  آراء وتجارب العملاء
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-2">
                  اطلع على ما يقوله عملاؤنا عن جودة الفنيين وسرعة الاستجابة الإدارية في مختلف مناطق
                  القاهرة والجيزة
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-0.5 text-amber-400" aria-label="تقييم 5 من 5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <span className="text-sm font-extrabold text-[#0F172A] tabular-nums" dir="ltr">
                  5.0 / 5.0
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((review) => (
                <blockquote
                  key={review.name}
                  className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-0.5 text-amber-400 mb-4" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed mb-6">{review.quote}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-50 text-[#1D5CFF] font-extrabold text-xs flex items-center justify-center shrink-0">
                      {review.initials}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">{review.name}</p>
                      <p className="text-xs text-slate-500">{review.location}</p>
                    </div>
                  </div>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* Emergency CTA Banner */}
        <section id="contact-cta" className="py-12 lg:py-16 bg-white">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-l from-[#0B1B44] via-[#132E73] to-[#1D4ED8] text-white px-6 py-10 sm:px-10 lg:px-14 lg:py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-xl">
                <p className="text-xs font-bold text-blue-200 mb-2.5">
                  خدمة سريعة في كافة أنحاء القاهرة والجيزة
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
                  هل تواجه عطلاً طارئاً في منزلك؟
                </h2>
                <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed">
                  أرسل طلبك الآن وسيقوم فريق QuickFix بالتواصل معك خلال دقائق لتنسيق الزيارة وتعيين
                  الفني المتخصص.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onStartBooking()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-blue-50 text-[#0F172A] text-sm font-extrabold transition-colors whitespace-nowrap shrink-0"
                >
                  <CalendarCheck className="w-4 h-4 text-[#1D5CFF]" />
                  <span>ابدأ حجز موعدك الآن</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenHotline}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="w-4 h-4" />
                  <span>اتصال مباشر</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 pt-12 pb-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-slate-100">
            <div>
              <QuickFixLogo size="sm" />
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-4 max-w-xs">
                منصة الصيانة المنزلية المعتمدة الأولى في القاهرة والجيزة. نقدم حلول السباكة،
                الكهرباء، التكييف والنجارة بأيدي فنيين محترفين وضمان معتمد.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-[#0F172A] mb-4">روابط سريعة</h3>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={() => onStartBooking()}
                    className="hover:text-[#1D5CFF] transition-colors"
                  >
                    طلب صيانة فورية
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('services')}
                    className="hover:text-[#1D5CFF] transition-colors"
                  >
                    الأسعار وضمان الخدمة
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="hover:text-[#1D5CFF] transition-colors"
                  >
                    بوابة إدارة الطلبات (للمشرفين)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenTerms}
                    className="hover:text-[#1D5CFF] transition-colors"
                  >
                    الشروط والأحكام
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-[#0F172A] mb-4">خدمة العملاء بمصر</h3>
              <ul className="space-y-3 text-sm text-slate-600">
                <li className="flex items-center gap-2.5">
                  <Headphones className="w-4 h-4 text-[#1D5CFF] shrink-0" />
                  <button
                    type="button"
                    onClick={onOpenHotline}
                    className="hover:text-[#1D5CFF] transition-colors font-mono tabular-nums"
                    dir="ltr"
                  >
                    +20 2 3344 5566
                  </button>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#1D5CFF] shrink-0" />
                  <span className="font-mono text-xs sm:text-sm" dir="ltr">
                    support@quickfix.eg
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#1D5CFF] shrink-0" />
                  <span>المعادي، القاهرة، جمهورية مصر العربية</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>© 2025 كويك فيكس مصر لخدمات الصيانة. جميع الحقوق محفوظة.</p>
            <p>خدمة متاحة على مدار 24/7 في محافظات القاهرة الكبرى</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
