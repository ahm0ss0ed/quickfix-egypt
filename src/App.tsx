import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginModal, HotlineModal, TermsModal } from './components/AppModals';
import { BookingPage } from './components/BookingPage';
import { LandingPage } from './components/LandingPage';
import { DEFAULT_ADMIN, INITIAL_ORDERS } from './data/mockOrders';
import { AdminProfile, AppScreen, MaintenanceOrder, OrderStatus, ServiceCategory } from './types';

const STORAGE_KEY = 'quickfix_egypt_orders_v1';

const loadInitialOrders = (): MaintenanceOrder[] => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_ORDERS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_ORDERS;
  } catch {
    return INITIAL_ORDERS;
  }
};

const getScreenFromHash = (): AppScreen => {
  const hash = window.location.hash.replace('#', '');
  if (hash === 'booking' || hash === 'admin' || hash === 'landing') {
    return hash;
  }
  return 'landing';
};

export default function App() {
  const [screen, setScreen] = useState<AppScreen>(getScreenFromHash);
  const [orders, setOrders] = useState<MaintenanceOrder[]>(loadInitialOrders);
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    () => loadInitialOrders()[0]?.id || '#QF-84920'
  );
  const [preselectedService, setPreselectedService] = useState<ServiceCategory | undefined>(
    undefined
  );
  const [adminProfile, setAdminProfile] = useState<AdminProfile>(DEFAULT_ADMIN);

  // Modals
  const [hotlineOpen, setHotlineOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    const onHashChange = () => {
      setScreen(getScreenFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const navigateTo = (next: AppScreen) => {
    setScreen(next);
    if (window.location.hash !== `#${next}`) {
      window.location.hash = next;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartBooking = (service?: ServiceCategory) => {
    setPreselectedService(service);
    navigateTo('booking');
  };

  const handleCreateOrder = (newOrder: MaintenanceOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    setSelectedOrderId(newOrder.id);
    showToast(`تم حفظ طلب الصيانة ${newOrder.id} بنجاح وإرساله لفريق العمليات.`);
  };

  const handleUpdateOrderStatus = (id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    const labels: Record<OrderStatus, string> = {
      pending: 'قيد المراجعة',
      accepted: 'مقبول وتم تأكيد الموعد',
      completed: 'مكتمل بنجاح',
      rejected: 'مرفوض',
    };
    showToast(`تم تحديث حالة الطلب ${id} إلى: ${labels[status]}.`);
  };

  const handleUpdateOrderNotes = (id: string, notes: string) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, adminNotes: notes } : o)));
  };

  const handleResetDemoData = () => {
    setOrders(INITIAL_ORDERS);
    setSelectedOrderId(INITIAL_ORDERS[0].id);
    showToast('تمت استعادة البيانات الافتراضية للطلبات بنجاح.');
  };

  return (
    <div dir="rtl" className="min-h-screen">
      {screen === 'landing' && (
        <LandingPage
          adminProfile={adminProfile}
          onStartBooking={handleStartBooking}
          onOpenAdmin={() => navigateTo('admin')}
          onOpenHotline={() => setHotlineOpen(true)}
          onOpenTerms={() => setTermsOpen(true)}
        />
      )}

      {screen === 'booking' && (
        <BookingPage
          initialService={preselectedService}
          onBackHome={() => navigateTo('landing')}
          onOpenHotline={() => setHotlineOpen(true)}
          onOpenAdminWithOrder={(orderId) => {
            if (orderId) setSelectedOrderId(orderId);
            navigateTo('admin');
          }}
          onSubmitOrder={handleCreateOrder}
        />
      )}

      {screen === 'admin' && (
        <AdminDashboard
          orders={orders}
          selectedOrderId={selectedOrderId}
          adminProfile={adminProfile}
          onSelectOrder={setSelectedOrderId}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onUpdateOrderNotes={handleUpdateOrderNotes}
          onNavigateLanding={() => navigateTo('landing')}
          onNavigateBooking={() => handleStartBooking()}
          onOpenLoginModal={() => setAdminLoginOpen(true)}
          onResetDemoData={handleResetDemoData}
          onNotify={showToast}
        />
      )}

      {/* Interactive Modals */}
      <HotlineModal
        open={hotlineOpen}
        onClose={() => setHotlineOpen(false)}
        onNotify={showToast}
      />
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
      <AdminLoginModal
        open={adminLoginOpen}
        currentAdmin={adminProfile}
        onClose={() => setAdminLoginOpen(false)}
        onLoginSuccess={(profile) => {
          setAdminProfile(profile);
          setAdminLoginOpen(false);
          navigateTo('admin');
          showToast(`تم تسجيل الدخول بنجاح باسم ${profile.name} (${profile.role}).`);
        }}
      />

      {/* Non-blocking Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 max-w-sm bg-[#0F172A] text-white px-4 py-3 rounded-2xl shadow-lg border border-slate-700/80 flex items-center gap-2.5 text-xs sm:text-sm font-bold"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
