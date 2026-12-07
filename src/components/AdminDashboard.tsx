import React, { useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Hammer,
  Hourglass,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Menu,
  PaintRoller,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Snowflake,
  TrendingUp,
  UserCog,
  Users,
  Wrench,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { HISTORICAL_KPI_OFFSETS, SERVICE_OFFERINGS } from '../data/mockOrders';
import { AdminProfile, AdminTab, MaintenanceOrder, OrderStatus, ServiceCategory } from '../types';
import { QuickFixLogo } from './QuickFixLogo';
import { SafeImage } from './SafeImage';

interface AdminDashboardProps {
  orders: MaintenanceOrder[];
  selectedOrderId: string;
  adminProfile: AdminProfile;
  onSelectOrder: (id: string) => void;
  onUpdateOrderStatus: (id: string, status: OrderStatus) => void;
  onUpdateOrderNotes: (id: string, notes: string) => void;
  onNavigateLanding: () => void;
  onNavigateBooking: () => void;
  onOpenLoginModal: () => void;
  onResetDemoData: () => void;
  onNotify: (message: string) => void;
}

type QuickFilter = 'all' | 'cairo' | 'giza' | 'urgent_ac';

const SERVICE_ICONS: Record<ServiceCategory, React.ReactNode> = {
  ac: <Snowflake className="w-4 h-4 text-[#1D5CFF] shrink-0" />,
  plumbing: <Wrench className="w-4 h-4 text-[#1D5CFF] shrink-0" />,
  electrical: <Zap className="w-4 h-4 text-[#1D5CFF] shrink-0" />,
  painting: <PaintRoller className="w-4 h-4 text-[#1D5CFF] shrink-0" />,
  general: <Hammer className="w-4 h-4 text-[#1D5CFF] shrink-0" />,
};

const STATUS_META: Record<
  OrderStatus,
  { label: string; textClass: string; bgClass: string; icon: React.ReactNode }
> = {
  pending: {
    label: 'قيد المراجعة',
    textClass: 'text-amber-800',
    bgClass: 'bg-amber-50 border border-amber-200/80',
    icon: <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />,
  },
  accepted: {
    label: 'مقبول',
    textClass: 'text-emerald-800',
    bgClass: 'bg-emerald-50 border border-emerald-200/80',
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />,
  },
  completed: {
    label: 'مكتمل',
    textClass: 'text-blue-800',
    bgClass: 'bg-blue-50 border border-blue-200/80',
    icon: <ClipboardCheck className="w-3.5 h-3.5 text-[#1D5CFF] shrink-0" />,
  },
  rejected: {
    label: 'مرفوض',
    textClass: 'text-rose-800',
    bgClass: 'bg-rose-50 border border-rose-200/80',
    icon: <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />,
  },
};

const PAGE_SIZE = 5;

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  orders,
  selectedOrderId,
  adminProfile,
  onSelectOrder,
  onUpdateOrderStatus,
  onUpdateOrderNotes,
  onNavigateLanding,
  onNavigateBooking,
  onOpenLoginModal,
  onResetDemoData,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [serviceFilter, setServiceFilter] = useState<ServiceCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [dateRangeFilter, setDateRangeFilter] = useState<'30d' | '7d' | 'all'>('30d');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Settings tab local state
  const [workingHours, setWorkingHours] = useState('09:00 ص - 08:00 م');
  const [autoSmsConfirm, setAutoSmsConfirm] = useState(true);
  const [autoAssignRegion, setAutoAssignRegion] = useState(true);

  // Live KPI metrics (base archive + live operational orders)
  const kpiCounts = useMemo(() => {
    const livePending = orders.filter((o) => o.status === 'pending').length;
    const liveAccepted = orders.filter((o) => o.status === 'accepted').length;
    const liveCompleted = orders.filter((o) => o.status === 'completed').length;
    const liveRejected = orders.filter((o) => o.status === 'rejected').length;

    const pending = HISTORICAL_KPI_OFFSETS.pending + livePending;
    const accepted = HISTORICAL_KPI_OFFSETS.accepted + liveAccepted;
    const completed = HISTORICAL_KPI_OFFSETS.completed + liveCompleted;
    const rejected = HISTORICAL_KPI_OFFSETS.rejected + liveRejected;
    const total = pending + accepted + completed + rejected;

    const cairoCount = orders.filter((o) => o.governorate === 'cairo').length + 65;
    const gizaCount = orders.filter((o) => o.governorate === 'giza').length + 34;
    const urgentAcCount = orders.filter((o) => o.serviceCategory === 'ac' && o.isUrgent).length;

    return {
      total,
      pending,
      accepted,
      completed,
      rejected,
      livePending,
      cairoCount,
      gizaCount,
      urgentAcCount,
    };
  }, [orders]);

  // Filtered orders
  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (serviceFilter !== 'all' && order.serviceCategory !== serviceFilter) return false;
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (quickFilter === 'cairo' && order.governorate !== 'cairo') return false;
      if (quickFilter === 'giza' && order.governorate !== 'giza') return false;
      if (quickFilter === 'urgent_ac' && !(order.serviceCategory === 'ac' && order.isUrgent)) {
        return false;
      }
      if (dateRangeFilter === '7d') {
        const recentIds = new Set(orders.slice(0, 10).map((o) => o.id));
        if (!recentIds.has(order.id)) return false;
      }
      if (q) {
        const haystack = [
          order.id,
          order.customerName,
          order.phone,
          order.district,
          order.city,
          order.serviceShortLabel,
          order.serviceDetailedTitle,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [orders, searchQuery, serviceFilter, statusFilter, dateRangeFilter, quickFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredOrders.slice(start, start + PAGE_SIZE);
  }, [filteredOrders, safePage]);

  const selectedOrder = useMemo(() => {
    return (
      orders.find((o) => o.id === selectedOrderId) ||
      filteredOrders[0] ||
      orders[0] ||
      null
    );
  }, [orders, filteredOrders, selectedOrderId]);

  const [draftNote, setDraftNote] = useState(selectedOrder?.adminNotes || '');
  const [noteOrderRef, setNoteOrderRef] = useState(selectedOrder?.id || '');

  if (selectedOrder && selectedOrder.id !== noteOrderRef) {
    setNoteOrderRef(selectedOrder.id);
    setDraftNote(selectedOrder.adminNotes);
  }

  // Unique customers derived from live orders
  const customersList = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        initials: string;
        phone: string;
        email: string;
        location: string;
        ordersCount: number;
        lastService: string;
        lastOrderId: string;
      }
    >();

    orders.forEach((order) => {
      const key = order.phone.replace(/\s/g, '');
      const existing = map.get(key);
      if (existing) {
        existing.ordersCount += 1;
      } else {
        map.set(key, {
          name: order.customerName,
          initials: order.customerInitials,
          phone: order.phone,
          email: order.email,
          location: `${order.district}، ${order.city}`,
          ordersCount: 1,
          lastService: order.serviceShortLabel,
          lastOrderId: order.id,
        });
      }
    });

    return Array.from(map.values());
  }, [orders]);

  const pendingOrdersList = useMemo(
    () => orders.filter((o) => o.status === 'pending'),
    [orders]
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      onNotify('تم تحديث بيانات الطلبات والإحصائيات بنجاح.');
    }, 350);
  };

  const handleExportCsv = () => {
    const headers = [
      'رقم الطلب',
      'اسم العميل',
      'رقم الهاتف',
      'المنطقة',
      'المحافظة',
      'الخدمة',
      'الموعد المطلوب',
      'الحالة',
      'ملاحظات المشرف',
    ];
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = filteredOrders.map((o) => [
      o.id,
      o.customerName,
      o.phone,
      o.district,
      o.city,
      o.serviceDetailedTitle,
      `${o.requestedDateFormatted} (${o.timeSlotLabel})`,
      STATUS_META[o.status].label,
      o.adminNotes,
    ]);
    const csvContent =
      '\uFEFF' + [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `quickfix-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify(`تم تصدير ${filteredOrders.length} طلب بنجاح بصيغة Excel (CSV).`);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setServiceFilter('all');
    setStatusFilter('all');
    setDateRangeFilter('30d');
    setQuickFilter('all');
    setCurrentPage(1);
  };

  const handleSaveNotes = () => {
    if (!selectedOrder) return;
    onUpdateOrderNotes(selectedOrder.id, draftNote);
    onNotify(`تم حفظ ملاحظات المشرف للطلب ${selectedOrder.id}.`);
  };

  const firstName = adminProfile.name.split(' ')[0] || 'سارة';

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'orders',
      label: 'الطلبات',
      icon: <ClipboardList className="w-4 h-4" />,
      count: orders.length,
    },
    {
      id: 'customers',
      label: 'العملاء',
      icon: <Users className="w-4 h-4" />,
      count: customersList.length,
    },
    { id: 'settings', label: 'الإعدادات', icon: <Settings className="w-4 h-4" /> },
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0F172A] text-slate-200">
      <div className="px-5 py-6 border-b border-slate-800/90 flex items-center justify-between">
        <QuickFixLogo variant="dark" subtitle="إدارة العمليات مصر" onClick={onNavigateLanding} />
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="إغلاق القائمة الجانبية"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="قائمة لوحة التحكم" className="flex-1 px-3 py-5 space-y-1.5">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#1D5CFF] text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isActive ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 mt-4 border-t border-slate-800/90">
          <button
            type="button"
            onClick={onNavigateBooking}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-300 hover:bg-slate-800/80 hover:text-white transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-blue-400" />
            <span>تسجيل طلب صيانة جديد</span>
          </button>
          <button
            type="button"
            onClick={onNavigateLanding}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-300 hover:bg-slate-800/80 hover:text-white transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4 text-slate-400" />
            <span>الموقع العام للعملاء</span>
          </button>
        </div>
      </nav>

      <div className="p-4 border-t border-slate-800/90">
        <button
          type="button"
          onClick={() => {
            onNotify('تم تسجيل الخروج من جلسة الإدارة بنجاح.');
            onNavigateLanding();
          }}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-[#0F172A] flex">
      {/* Desktop Dark Navy Sidebar (Right side in RTL) */}
      <aside className="hidden lg:block w-[240px] shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[260px] max-w-[82vw] h-full shadow-xl">{SidebarContent}</div>
          <button
            type="button"
            aria-label="إغلاق القائمة"
            onClick={() => setMobileSidebarOpen(false)}
            className="flex-1 bg-slate-900/50 backdrop-blur-[1px]"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top White Utility Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="فتح قائمة التنقل"
                className="lg:hidden w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="بحث عن حجز، عميل، أو منطقة..."
                  aria-label="بحث شامل في الطلبات"
                  className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 pr-10 pl-4 py-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#1D5CFF] transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              {/* Pending Orders Notification Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotificationsOpen((v) => !v)}
                  aria-label="إشعارات الطلبات المعلقة"
                  className="relative w-10 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-600 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {pendingOrdersList.length > 0 && (
                    <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold font-mono tabular-nums flex items-center justify-center">
                      {pendingOrdersList.length}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute left-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-lg p-3 z-40">
                    <div className="flex items-center justify-between px-2 py-1.5 border-b border-slate-100 mb-2">
                      <span className="text-xs font-extrabold text-[#0F172A]">
                        طلبات بانتظار المراجعة ({pendingOrdersList.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotificationsOpen(false)}
                        className="text-slate-400 hover:text-slate-700"
                        aria-label="إغلاق الإشعارات"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {pendingOrdersList.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-5">
                        تمت مراجعة جميع الطلبات الواردة.
                      </p>
                    ) : (
                      <ul className="space-y-1 max-h-64 overflow-y-auto">
                        {pendingOrdersList.map((order) => (
                          <li key={order.id}>
                            <button
                              type="button"
                              onClick={() => {
                                onSelectOrder(order.id);
                                setActiveTab('overview');
                                setNotificationsOpen(false);
                              }}
                              className="w-full text-right px-3 py-2 rounded-xl hover:bg-slate-50 transition-colors"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[#0F172A]">
                                  {order.customerName}
                                </span>
                                <span
                                  className="text-[11px] font-mono tabular-nums text-[#1D5CFF] font-semibold"
                                  dir="ltr"
                                >
                                  {order.id}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                {order.serviceShortLabel} · {order.district}
                              </p>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {/* Operator Profile */}
              <div className="flex items-center gap-3 pr-3 border-r border-slate-200">
                <div className="text-left hidden sm:block">
                  <p className="text-sm font-extrabold text-[#0F172A] leading-tight">
                    {adminProfile.name}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{adminProfile.role}</p>
                </div>
                <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 shrink-0">
                  <SafeImage
                    src={adminProfile.avatarUrl}
                    alt={adminProfile.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Active Session Context Bar */}
          <div className="bg-[#EEF4FF] border-t border-blue-100 px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <ShieldCheck className="w-4 h-4 text-[#1D5CFF] shrink-0" />
              <span className="font-extrabold text-[#0F172A]">جلسة إدارية نشطة:</span>
              <span className="text-slate-600">
                مسجل كمسؤول تشغيل ومراجعة الحجوزات في {adminProfile.scope}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-emerald-700 font-bold">
                تزامن مباشر مع بوابة الحجوزات
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <button
                type="button"
                onClick={onOpenLoginModal}
                className="inline-flex items-center gap-1.5 font-bold text-[#1D5CFF] hover:text-[#1546C7] transition-colors whitespace-nowrap"
              >
                <UserCog className="w-3.5 h-3.5" />
                <span>محاكاة نافذة تسجيل دخول المشرفين</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Scrollable Workspace */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-7 max-w-[1440px] w-full mx-auto">
          {/* Page Header & Actions */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold text-[#1D5CFF] mb-1">
                بوابة الإدارة المركزية · جمهورية مصر العربية
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                {activeTab === 'overview' && 'لوحة التحكم وإدارة الطلبات'}
                {activeTab === 'orders' && 'سجل جميع طلبات الصيانة'}
                {activeTab === 'customers' && 'دليل عملاء كويك فيكس'}
                {activeTab === 'settings' && 'إعدادات التشغيل والنطاق الجغرافي'}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                {activeTab === 'overview' &&
                  `مرحباً ${firstName}، إليك ملخص الطلبات الواردة وحالات الصيانة المنزلية المجدولة لليوم.`}
                {activeTab === 'orders' &&
                  'عرض شامل وتصفية متقدمة لكافة الطلبات الواردة عبر الموقع وخدمة العملاء.'}
                {activeTab === 'customers' &&
                  'قاعدة بيانات العملاء المسجلين وعدد طلبات الصيانة المنفذة في القاهرة والجيزة.'}
                {activeTab === 'settings' &&
                  'تخصيص مواعيد العمل الرسمية، إشعارات التأكيد، وخيارات البيانات التجريبية.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleRefresh}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#1D5CFF]' : ''}`} />
                <span>تحديث البيانات</span>
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D5CFF] hover:bg-[#1546C7] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>تصدير التقرير (Excel)</span>
              </button>
            </div>
          </div>

          {/* 5 KPI Summary Cards (shown on Overview and Orders) */}
          {(activeTab === 'overview' || activeTab === 'orders') && (
            <section
              aria-label="ملخص مؤشرات الطلبات"
              className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-6"
            >
              {/* Total Orders */}
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setCurrentPage(1);
                }}
                className={`text-right rounded-2xl p-5 border transition-all ${
                  statusFilter === 'all'
                    ? 'bg-white border-slate-300 shadow-sm'
                    : 'bg-white border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold text-slate-600">إجمالي الطلبات</span>
                  <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-[#0F172A] tabular-nums">
                    {kpiCounts.total}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">طلب صيانة</span>
                </div>
                <p className="mt-2.5 text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                  <span>+12% مقارنة بالأسبوع الماضي</span>
                </p>
              </button>

              {/* Pending */}
              <button
                type="button"
                onClick={() => {
                  setStatusFilter(statusFilter === 'pending' ? 'all' : 'pending');
                  setCurrentPage(1);
                }}
                className={`text-right rounded-2xl p-5 border transition-all ${
                  statusFilter === 'pending'
                    ? 'bg-[#FFFBEB] border-amber-400 ring-1 ring-amber-300'
                    : 'bg-[#FFFDF5] border-amber-200/80 hover:border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold text-amber-800">قيد المراجعة</span>
                  <div className="w-8 h-8 rounded-lg bg-amber-100/80 text-amber-700 flex items-center justify-center shrink-0">
                    <Hourglass className="w-4 h-4" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-amber-700 tabular-nums">
                    {kpiCounts.pending}
                  </span>
                  <span className="text-xs font-semibold text-amber-700/80">طلب جديد</span>
                </div>
                <p className="mt-2.5 text-[11px] font-bold text-amber-800">
                  تحتاج اتخاذ إجراء ({kpiCounts.livePending} بالجدول)
                </p>
              </button>

              {/* Accepted */}
              <button
                type="button"
                onClick={() => {
                  setStatusFilter(statusFilter === 'accepted' ? 'all' : 'accepted');
                  setCurrentPage(1);
                }}
                className={`text-right rounded-2xl p-5 border transition-all ${
                  statusFilter === 'accepted'
                    ? 'bg-[#ECFDF5] border-emerald-400 ring-1 ring-emerald-300'
                    : 'bg-[#F4FBF7] border-emerald-200/80 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold text-emerald-800">الطلبات المقبولة</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-100/80 text-emerald-700 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-emerald-700 tabular-nums">
                    {kpiCounts.accepted}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700/80">مؤكدة</span>
                </div>
                <p className="mt-2.5 text-[11px] font-semibold text-emerald-700">
                  مجدولة لزيارات الفنيين
                </p>
              </button>

              {/* Completed */}
              <button
                type="button"
                onClick={() => {
                  setStatusFilter(statusFilter === 'completed' ? 'all' : 'completed');
                  setCurrentPage(1);
                }}
                className={`text-right rounded-2xl p-5 border transition-all ${
                  statusFilter === 'completed'
                    ? 'bg-[#EFF6FF] border-blue-400 ring-1 ring-blue-300'
                    : 'bg-[#F5F9FF] border-blue-200/80 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold text-blue-800">الطلبات المكتملة</span>
                  <div className="w-8 h-8 rounded-lg bg-blue-100/80 text-[#1D5CFF] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-[#1D5CFF] tabular-nums">
                    {kpiCounts.completed}
                  </span>
                  <span className="text-xs font-semibold text-blue-700/80">طلب منجز</span>
                </div>
                <p className="mt-2.5 text-[11px] font-semibold text-blue-700">
                  تمت الزيارة بنجاح 100%
                </p>
              </button>

              {/* Rejected */}
              <button
                type="button"
                onClick={() => {
                  setStatusFilter(statusFilter === 'rejected' ? 'all' : 'rejected');
                  setCurrentPage(1);
                }}
                className={`col-span-2 md:col-span-1 text-right rounded-2xl p-5 border transition-all ${
                  statusFilter === 'rejected'
                    ? 'bg-[#FEF2F2] border-rose-400 ring-1 ring-rose-300'
                    : 'bg-[#FFF7F7] border-rose-200/80 hover:border-rose-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold text-rose-800">الطلبات المرفوضة</span>
                  <div className="w-8 h-8 rounded-lg bg-rose-100/80 text-rose-600 flex items-center justify-center shrink-0">
                    <XCircle className="w-4 h-4" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-rose-600 tabular-nums">
                    {kpiCounts.rejected}
                  </span>
                  <span className="text-xs font-semibold text-rose-600/80">مرفوضة</span>
                </div>
                <p className="mt-2.5 text-[11px] font-semibold text-rose-700">
                  خارج النطاق الجغرافي
                </p>
              </button>
            </section>
          )}

          {/* TAB 1 & 2: OVERVIEW / ORDERS WORKSPACE */}
          {(activeTab === 'overview' || activeTab === 'orders') && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Right Column: Filters + Data Table + Bottom Insights */}
              <div
                className={`${
                  activeTab === 'overview' ? 'xl:col-span-8' : 'xl:col-span-12'
                } space-y-5 min-w-0`}
              >
                {/* Filter Card */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setCurrentPage(1);
                        }}
                        placeholder="ابحث بالرقم أو العميل..."
                        className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 pr-9 pl-3 py-2.5 text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#1D5CFF]"
                      />
                    </div>

                    <select
                      aria-label="تصفية حسب الخدمة"
                      value={serviceFilter}
                      onChange={(e) => {
                        setServiceFilter(e.target.value as ServiceCategory | 'all');
                        setCurrentPage(1);
                      }}
                      className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 focus:bg-white focus:border-[#1D5CFF]"
                    >
                      <option value="all">جميع الخدمات</option>
                      {SERVICE_OFFERINGS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="تصفية حسب الحالة"
                      value={statusFilter}
                      onChange={(e) => {
                        setStatusFilter(e.target.value as OrderStatus | 'all');
                        setCurrentPage(1);
                      }}
                      className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 focus:bg-white focus:border-[#1D5CFF]"
                    >
                      <option value="all">جميع الحالات</option>
                      <option value="pending">قيد المراجعة</option>
                      <option value="accepted">مقبول</option>
                      <option value="completed">مكتمل</option>
                      <option value="rejected">مرفوض</option>
                    </select>

                    <select
                      aria-label="تصفية حسب الفترة"
                      value={dateRangeFilter}
                      onChange={(e) => {
                        setDateRangeFilter(e.target.value as '30d' | '7d' | 'all');
                        setCurrentPage(1);
                      }}
                      className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 focus:bg-white focus:border-[#1D5CFF]"
                    >
                      <option value="30d">آخر 30 يوم</option>
                      <option value="7d">آخر 7 أيام</option>
                      <option value="all">كل الفترات</option>
                    </select>
                  </div>

                  {/* Quick Interactive Filter Buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs font-bold text-slate-500 ml-1">تصفية سريعة:</span>
                    {[
                      { id: 'all' as QuickFilter, label: 'الكل' },
                      {
                        id: 'cairo' as QuickFilter,
                        label: `طلبات القاهرة (${kpiCounts.cairoCount})`,
                      },
                      {
                        id: 'giza' as QuickFilter,
                        label: `طلبات الجيزة (${kpiCounts.gizaCount})`,
                      },
                      {
                        id: 'urgent_ac' as QuickFilter,
                        label: `طلبات التكييف المستعجلة (${kpiCounts.urgentAcCount})`,
                      },
                    ].map((btn) => {
                      const active = quickFilter === btn.id;
                      return (
                        <button
                          key={btn.id}
                          type="button"
                          onClick={() => {
                            setQuickFilter(btn.id);
                            setCurrentPage(1);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap tabular-nums ${
                            active
                              ? 'bg-[#EFF6FF] text-[#1D5CFF] border border-[#1D5CFF]/30'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 border border-transparent'
                          }`}
                        >
                          {btn.label}
                        </button>
                      );
                    })}

                    {(searchQuery ||
                      serviceFilter !== 'all' ||
                      statusFilter !== 'all' ||
                      quickFilter !== 'all') && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mr-auto text-xs font-bold text-slate-500 hover:text-rose-600 transition-colors"
                      >
                        مسح التصفية
                      </button>
                    )}
                  </div>
                </div>

                {/* Orders Data Table Card */}
                <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-right border-collapse">
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-xs font-extrabold text-slate-500">
                          <th className="py-3.5 px-4 whitespace-nowrap">رقم الطلب</th>
                          <th className="py-3.5 px-4 whitespace-nowrap">العميل & المنطقة</th>
                          <th className="py-3.5 px-4 whitespace-nowrap">رقم الهاتف</th>
                          <th className="py-3.5 px-4 whitespace-nowrap">نوع الخدمة</th>
                          <th className="py-3.5 px-4 whitespace-nowrap">الموعد المطلوب</th>
                          <th className="py-3.5 px-4 whitespace-nowrap">الحالة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {isRefreshing ? (
                          Array.from({ length: PAGE_SIZE }).map((_, idx) => (
                            <tr key={idx} className="animate-pulse">
                              <td className="py-4 px-4">
                                <div className="h-4 w-20 bg-slate-200 rounded" />
                              </td>
                              <td className="py-4 px-4">
                                <div className="h-4 w-28 bg-slate-200 rounded mb-1.5" />
                                <div className="h-3 w-20 bg-slate-100 rounded" />
                              </td>
                              <td className="py-4 px-4">
                                <div className="h-4 w-24 bg-slate-200 rounded" />
                              </td>
                              <td className="py-4 px-4">
                                <div className="h-4 w-24 bg-slate-200 rounded" />
                              </td>
                              <td className="py-4 px-4">
                                <div className="h-4 w-24 bg-slate-200 rounded" />
                              </td>
                              <td className="py-4 px-4">
                                <div className="h-6 w-20 bg-slate-200 rounded-lg" />
                              </td>
                            </tr>
                          ))
                        ) : paginatedOrders.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-14 px-6 text-center">
                              <p className="text-sm font-bold text-[#0F172A] mb-1">
                                لا توجد طلبات مطابقة لخيارات البحث الحالية
                              </p>
                              <p className="text-xs text-slate-500 mb-4">
                                جرّب تعديل كلمات البحث أو إعادة ضبط الفلاتر لعرض جميع الحجوزات.
                              </p>
                              <button
                                type="button"
                                onClick={handleResetFilters}
                                className="px-4 py-2 rounded-xl bg-[#1D5CFF] hover:bg-[#1546C7] text-white text-xs font-bold transition-colors"
                              >
                                إعادة ضبط الفلاتر
                              </button>
                            </td>
                          </tr>
                        ) : (
                          paginatedOrders.map((order) => {
                            const isSelected = selectedOrder?.id === order.id;
                            const statusStyle = STATUS_META[order.status];
                            return (
                              <tr
                                key={order.id}
                                onClick={() => {
                                  onSelectOrder(order.id);
                                  if (activeTab === 'orders') {
                                    setActiveTab('overview');
                                  }
                                }}
                                className={`cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-[#EEF4FF]'
                                    : 'hover:bg-slate-50/90'
                                }`}
                              >
                                <td className="py-4 px-4 whitespace-nowrap">
                                  <span
                                    className={`font-mono text-xs font-bold tabular-nums ${
                                      isSelected ? 'text-[#1D5CFF]' : 'text-slate-700'
                                    }`}
                                    dir="ltr"
                                  >
                                    {order.id}
                                  </span>
                                </td>
                                <td className="py-4 px-4">
                                  <p className="font-bold text-[#0F172A] text-sm leading-snug">
                                    {order.customerName}
                                  </p>
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    {order.district}، {order.city}
                                  </p>
                                </td>
                                <td className="py-4 px-4 whitespace-nowrap">
                                  <span
                                    className="font-mono text-xs font-medium text-slate-700 tabular-nums"
                                    dir="ltr"
                                  >
                                    {order.phone}
                                  </span>
                                </td>
                                <td className="py-4 px-4">
                                  <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                                    {SERVICE_ICONS[order.serviceCategory]}
                                    <span>{order.serviceShortLabel}</span>
                                  </div>
                                </td>
                                <td className="py-4 px-4 whitespace-nowrap">
                                  <p className="text-xs font-bold text-[#0F172A] tabular-nums">
                                    {order.requestedDateFormatted}
                                  </p>
                                  <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                                    {order.timeSlotLabel}
                                  </p>
                                </td>
                                <td className="py-4 px-4 whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${statusStyle.bgClass} ${statusStyle.textClass}`}
                                  >
                                    {statusStyle.icon}
                                    <span>{statusStyle.label}</span>
                                  </span>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Footer */}
                  <div className="px-4 py-3.5 border-t border-slate-100 bg-white flex flex-wrap items-center justify-between gap-3 text-xs">
                    <p className="text-slate-500 font-medium tabular-nums">
                      عرض <strong className="text-[#0F172A]">{paginatedOrders.length}</strong> من
                      أصل <strong className="text-[#0F172A]">{filteredOrders.length}</strong> طلب
                      نشط ({kpiCounts.total} إجمالي الأرشيف)
                    </p>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        السابق
                      </button>
                      {Array.from({ length: totalPages }).map((_, idx) => {
                        const pageNum = idx + 1;
                        const active = pageNum === safePage;
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => setCurrentPage(pageNum)}
                            className={`w-8 h-8 rounded-lg font-mono text-xs font-bold tabular-nums transition-colors ${
                              active
                                ? 'bg-[#1D5CFF] text-white'
                                : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        التالي
                      </button>
                    </div>
                  </div>
                </div>

                {/* Bottom 2 Operational Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D5CFF] flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#0F172A]">
                        متوسط وقت المراجعة والتأكيد
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed tabular-nums">
                        18 دقيقة خلال ساعات العمل الرسمية ({workingHours})
                      </p>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#0F172A]">
                        تغطية النطاق الجغرافي النشط
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        القاهرة الجديدة، المعادي، التجمع، الشيخ زايد، 6 أكتوبر، الجيزة
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Left Column: Selected Order Detail Panel (Overview tab) */}
              {activeTab === 'overview' && selectedOrder && (
                <aside
                  aria-label="تفاصيل الطلب المحدد"
                  className="xl:col-span-4 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-5 xl:sticky xl:top-32"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-slate-500">تفاصيل الطلب المحدد</span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${STATUS_META[selectedOrder.status].bgClass} ${STATUS_META[selectedOrder.status].textClass}`}
                        >
                          {STATUS_META[selectedOrder.status].icon}
                          <span>{STATUS_META[selectedOrder.status].label}</span>
                        </span>
                      </div>
                      <h2
                        className="text-xl font-extrabold text-[#0F172A] font-mono tabular-nums"
                        dir="ltr"
                      >
                        {selectedOrder.id}
                      </h2>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D5CFF] flex items-center justify-center shrink-0">
                      <ClipboardList className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="bg-[#F8FAFC] rounded-xl p-4 space-y-3 border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#1D5CFF] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                        {selectedOrder.customerInitials}
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-[#0F172A]">
                          {selectedOrder.customerName}
                        </p>
                        <p className="text-[11px] text-slate-500">{selectedOrder.customerTag}</p>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-slate-200/70 space-y-2 text-xs text-slate-600">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-slate-500">
                          <Phone className="w-3.5 h-3.5 text-[#1D5CFF]" />
                          <span>الهاتف</span>
                        </span>
                        <span
                          className="font-mono font-bold text-[#0F172A] tabular-nums"
                          dir="ltr"
                        >
                          {selectedOrder.phone}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-slate-500">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span>البريد</span>
                        </span>
                        <span className="font-mono text-[11px] text-slate-700 truncate" dir="ltr">
                          {selectedOrder.email}
                        </span>
                      </div>
                      <div className="flex items-start gap-2 pt-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span className="leading-relaxed text-slate-700">
                          {selectedOrder.fullAddress}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Requested Service */}
                  <div>
                    <p className="text-xs font-bold text-slate-500 mb-2">الخدمة المطلوبة:</p>
                    <div className="bg-[#EEF4FF] border border-blue-100 rounded-xl px-4 py-3 flex items-center gap-2.5">
                      {SERVICE_ICONS[selectedOrder.serviceCategory]}
                      <span className="text-sm font-extrabold text-[#0F172A]">
                        {selectedOrder.serviceDetailedTitle}
                      </span>
                    </div>
                  </div>

                  {/* Customer Problem Description */}
                  <div>
                    <p className="text-xs font-bold text-slate-500 mb-2">
                      وصف المشكلة كما أوردها العميل:
                    </p>
                    <div className="bg-[#F8FAFC] border border-slate-100 rounded-xl p-3.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {selectedOrder.problemDescription}
                    </div>
                  </div>

                  {/* Proposed Appointment */}
                  <div className="bg-[#F8FAFC] border border-slate-100 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 shrink-0">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>الموعد المقترح:</span>
                    </span>
                    <span className="text-xs font-extrabold text-[#0F172A] text-left tabular-nums">
                      {selectedOrder.appointmentFullLabel}
                    </span>
                  </div>

                  {/* Internal Admin Notes (Editable) */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <label
                        htmlFor="admin-internal-notes"
                        className="text-xs font-bold text-slate-700"
                      >
                        ملاحظات المشرف الداخلي:
                      </label>
                      <span className="text-[11px] font-bold text-[#1D5CFF]">
                        تظهر للمشرفين فقط
                      </span>
                    </div>
                    <textarea
                      id="admin-internal-notes"
                      rows={3}
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      placeholder="أضف ملاحظة حول الفني المخصص أو تفاصيل المكالمة..."
                      className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 p-3 text-xs text-slate-700 leading-relaxed focus:bg-white focus:border-[#1D5CFF]"
                    />
                    {draftNote !== selectedOrder.adminNotes && (
                      <button
                        type="button"
                        onClick={handleSaveNotes}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#1D5CFF] hover:text-[#1546C7]"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>حفظ الملاحظات</span>
                      </button>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => onUpdateOrderStatus(selectedOrder.id, 'accepted')}
                      className="w-full py-3 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>قبول الطلب وتأكيد الموعد</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(selectedOrder.id, 'completed')}
                        className="py-2.5 px-3 rounded-xl bg-[#1D5CFF] hover:bg-[#1546C7] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <ClipboardCheck className="w-4 h-4" />
                        <span>تحديد كمنجز</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(selectedOrder.id, 'rejected')}
                        className="py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <X className="w-4 h-4" />
                        <span>رفض الطلب</span>
                      </button>
                    </div>
                  </div>
                </aside>
              )}
            </div>
          )}

          {/* TAB 3: CUSTOMERS DIRECTORY */}
          {activeTab === 'customers' && (
            <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-extrabold text-[#0F172A]">
                    سجل العملاء النشطين ({customersList.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    يتم تحديث قائمة العملاء تلقائياً مع كل طلب صيانة جديد.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onNavigateBooking}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1D5CFF] hover:bg-[#1546C7] text-white text-xs font-bold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة حجز لعميل</span>
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-xs font-extrabold text-slate-500">
                      <th className="py-3.5 px-5">العميل</th>
                      <th className="py-3.5 px-5">رقم الهاتف</th>
                      <th className="py-3.5 px-5">المنطقة</th>
                      <th className="py-3.5 px-5">آخر خدمة</th>
                      <th className="py-3.5 px-5">عدد الطلبات</th>
                      <th className="py-3.5 px-5">إجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {customersList.map((customer) => (
                      <tr key={customer.phone} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-blue-50 text-[#1D5CFF] font-extrabold text-xs flex items-center justify-center shrink-0">
                              {customer.initials}
                            </div>
                            <div>
                              <p className="font-bold text-[#0F172A]">{customer.name}</p>
                              <p className="text-[11px] font-mono text-slate-400" dir="ltr">
                                {customer.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 font-mono text-xs tabular-nums" dir="ltr">
                          {customer.phone}
                        </td>
                        <td className="py-3.5 px-5 text-xs font-semibold text-slate-700">
                          {customer.location}
                        </td>
                        <td className="py-3.5 px-5 text-xs text-slate-600">
                          {customer.lastService}
                        </td>
                        <td className="py-3.5 px-5 font-mono text-xs font-bold tabular-nums text-[#0F172A]">
                          {customer.ordersCount}
                        </td>
                        <td className="py-3.5 px-5">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectOrder(customer.lastOrderId);
                              setActiveTab('overview');
                            }}
                            className="text-xs font-bold text-[#1D5CFF] hover:text-[#1546C7]"
                          >
                            عرض آخر طلب
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* TAB 4: OPERATIONS SETTINGS */}
          {activeTab === 'settings' && (
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
                <h2 className="text-base font-extrabold text-[#0F172A]">
                  إعدادات ساعات العمل والتأكيد
                </h2>

                <div>
                  <label
                    htmlFor="working-hours-input"
                    className="block text-xs font-bold text-slate-700 mb-2"
                  >
                    ساعات العمل الرسمية (القاهرة والجيزة)
                  </label>
                  <input
                    id="working-hours-input"
                    type="text"
                    value={workingHours}
                    onChange={(e) => setWorkingHours(e.target.value)}
                    className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#1D5CFF]"
                  />
                </div>

                <label className="flex items-center justify-between gap-4 py-2 border-t border-slate-100 cursor-pointer">
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">
                      إرسال رسالة تأكيد فورية للعميل
                    </p>
                    <p className="text-xs text-slate-500">
                      إخطار العميل فور تغيير حالة الطلب إلى «مقبول»
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoSmsConfirm}
                    onChange={(e) => setAutoSmsConfirm(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#1D5CFF]"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 py-2 border-t border-slate-100 cursor-pointer">
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">
                      توجيه تلقائي حسب المنطقة الجغرافية
                    </p>
                    <p className="text-xs text-slate-500">
                      تصنيف طلبات القاهرة والجيزة واقتراح أقرب فني متاح
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoAssignRegion}
                    onChange={(e) => setAutoAssignRegion(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#1D5CFF]"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => onNotify('تم حفظ إعدادات التشغيل بنجاح.')}
                  className="px-5 py-2.5 rounded-xl bg-[#1D5CFF] hover:bg-[#1546C7] text-white text-sm font-bold transition-colors"
                >
                  حفظ الإعدادات
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
                <h2 className="text-base font-extrabold text-[#0F172A]">
                  إدارة الجلسة والبيانات التجريبية
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  يمكنك تبديل حساب المشرف الحالي لمعاينة تجربة تسجيل الدخول، أو إعادة ضبط بيانات
                  الطلبات إلى الحالة الافتراضية في أي وقت.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onOpenLoginModal}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] text-xs sm:text-sm font-bold transition-colors"
                  >
                    <UserCog className="w-4 h-4 text-[#1D5CFF]" />
                    <span>تبديل حساب المشرف</span>
                  </button>
                  <button
                    type="button"
                    onClick={onResetDemoData}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs sm:text-sm font-bold transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>استعادة البيانات الافتراضية</span>
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};
