import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Eye,
  EyeOff,
  FolderKanban,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Package,
  RefreshCw,
  Settings2,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react';
import { AdminCategories } from '../components/admin/AdminCategories';
import { AdminContent } from '../components/admin/AdminContent';
import { AdminMessages } from '../components/admin/AdminMessages';
import { AdminOrders } from '../components/admin/AdminOrders';
import { AdminOverview } from '../components/admin/AdminOverview';
import { AdminProducts } from '../components/admin/AdminProducts';
import { AdminSecuritySettings } from '../components/admin/AdminSecuritySettings';
import { BrandLogo } from '../components/BrandLogo';
import { useStore } from '../context/StoreContext';

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'messages' | 'content' | 'security';

const TABS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'لوحة المعلومات', icon: LayoutDashboard },
  { id: 'products', label: 'المنتجات', icon: Package },
  { id: 'categories', label: 'التصنيفات', icon: FolderKanban },
  { id: 'orders', label: 'الطلبات', icon: ShoppingCart },
  { id: 'messages', label: 'الرسائل', icon: Mail },
  { id: 'content', label: 'محتوى الموقع', icon: Settings2 },
  { id: 'security', label: 'الأمان وكلمة المرور', icon: ShieldCheck },
];

export function AdminPage() {
  const {
    isAdminAuthenticated,
    adminNeedsSetup,
    adminDbUnavailable,
    adminStatusMessage,
    authChecking,
    authLoading,
    authError,
    setupAdminAccount,
    loginAdminWithPassword,
    logoutAdminDemo,
    refreshAdminAuthStatus,
    orders,
    messages,
    navigate,
    siteContent,
  } = useStore();

  const newOrdersCount = orders.filter((o) => o.status === 'new').length;
  const newMessagesCount = messages.filter((m) => m.status === 'new').length;
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showSetupPassword, setShowSetupPassword] = useState(false);
  const [showSetupConfirm, setShowSetupConfirm] = useState(false);
  const [localError, setLocalError] = useState('');
  const [reauthNotice, setReauthNotice] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setReauthNotice('');
    if (!password) {
      setLocalError('يرجى إدخال كلمة المرور.');
      return;
    }
    const ok = await loginAdminWithPassword(password);
    if (ok) {
      setPassword('');
    }
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    if (!setupPassword || !setupConfirmPassword) {
      setLocalError('يرجى إدخال كلمة المرور وتأكيدها.');
      return;
    }
    if (setupPassword !== setupConfirmPassword) {
      setLocalError('كلمة المرور وتأكيدها غير متطابقين.');
      return;
    }
    const ok = await setupAdminAccount(setupPassword, setupConfirmPassword);
    if (ok) {
      setSetupPassword('');
      setSetupConfirmPassword('');
    }
  };

  if (authChecking) {
    return (
      <div className="flex min-h-[82vh] items-center justify-center bg-white px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-[#EAEAEA] bg-white p-8 text-center shadow-sm">
          <BrandLogo brandName={siteContent.brandName} size="lg" align="center" />
          <p className="mt-5 text-sm text-[#595456]">جاري التحقق من حالة الجلسة...</p>
        </div>
      </div>
    );
  }

  if (!isAdminAuthenticated) {
    const displayedError = localError || authError;

    return (
      <div className="flex min-h-[82vh] items-center justify-center bg-white px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-[#EAEAEA] bg-white p-8 shadow-sm">
          <div className="flex flex-col items-center text-center">
            <BrandLogo brandName={siteContent.brandName} size="lg" align="center" />
            <div className="mt-5 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#EAEAEA] bg-white text-[#29182B]">
              {adminNeedsSetup ? (
                <ShieldCheck className="h-5 w-5 text-[#C5A059]" />
              ) : (
                <Lock className="h-5 w-5 text-[#C5A059]" />
              )}
            </div>
            <h1 className="mt-3 text-xl font-semibold text-[#29182B]">
              {adminDbUnavailable
                ? 'تعذّر الاتصال بحساب المدير'
                : adminNeedsSetup
                ? 'إعداد حساب المدير الأول'
                : 'تسجيل دخول المدير'}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#595456]">
              {adminDbUnavailable
                ? adminStatusMessage || 'تأكد من إعداد اتصال قاعدة بيانات Neon في إعدادات الأسرار.'
                : adminNeedsSetup
                ? 'لم يتم تعيين كلمة مرور المدير بعد. اختر كلمة مرور قوية لإنشاء حساب المدير الوحيد (يُستخدم هذا الإعداد مرة واحدة فقط).'
                : 'أدخل كلمة مرور المدير للوصول إلى لوحة إدارة المتجر.'}
            </p>
          </div>

          {adminDbUnavailable ? (
            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => void refreshAdminAuthStatus()}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#29182B] text-sm font-semibold text-white transition-colors hover:bg-[#3C253F]"
              >
                <RefreshCw className="h-4 w-4" />
                <span>إعادة المحاولة</span>
              </button>
            </div>
          ) : adminNeedsSetup ? (
            <form onSubmit={handleSetupSubmit} className="mt-6 space-y-4">
              {displayedError && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#F0DFE3] bg-[#FDF7F8] px-3 py-2 text-center text-xs font-medium text-[#8F3D4B]"
                >
                  {displayedError}
                </p>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#29182B]">
                  كلمة المرور الجديدة
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showSetupPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    placeholder="8 أحرف على الأقل"
                    className="h-11 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 pl-10 text-sm text-[#1E1B1C] focus:border-[#C5A059] focus:outline-none"
                    required
                  />
                  <button
                    type="button"
                    aria-label={showSetupPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    onClick={() => setShowSetupPassword((v) => !v)}
                    className="absolute inset-y-0 left-0 flex items-center px-3 text-[#595456] hover:text-[#29182B]"
                  >
                    {showSetupPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#29182B]">
                  تأكيد كلمة المرور الجديدة
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showSetupConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={setupConfirmPassword}
                    onChange={(e) => setSetupConfirmPassword(e.target.value)}
                    placeholder="أعد إدخال كلمة المرور"
                    className="h-11 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 pl-10 text-sm text-[#1E1B1C] focus:border-[#C5A059] focus:outline-none"
                    required
                  />
                  <button
                    type="button"
                    aria-label={showSetupConfirm ? 'إخفاء تأكيد كلمة المرور' : 'إظهار تأكيد كلمة المرور'}
                    onClick={() => setShowSetupConfirm((v) => !v)}
                    className="absolute inset-y-0 left-0 flex items-center px-3 text-[#595456] hover:text-[#29182B]"
                  >
                    {showSetupConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <p className="rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-[11px] leading-relaxed text-[#595456]">
                الحد الأدنى المطلوب هو 8 أحرف، ويُوصى باستخدام مزيج من الحروف الكبيرة والصغيرة والأرقام والرموز لمزيد من الأمان.
              </p>

              <button
                type="submit"
                disabled={authLoading}
                className="h-11 w-full rounded-lg bg-[#29182B] text-sm font-semibold text-white transition-colors hover:bg-[#3C253F] disabled:opacity-60"
              >
                {authLoading ? 'جاري الإنشاء...' : 'إنشاء حساب المدير'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              {reauthNotice && (
                <p
                  role="status"
                  className="rounded-lg border border-[#E6D9BE] bg-[#FBF8F1] px-3 py-2 text-center text-xs font-medium text-[#7A5D24]"
                >
                  {reauthNotice}
                </p>
              )}

              {displayedError && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#F0DFE3] bg-[#FDF7F8] px-3 py-2 text-center text-xs font-medium text-[#8F3D4B]"
                >
                  {displayedError}
                </p>
              )}

              <div>
                <label htmlFor="admin-password" className="block text-xs font-semibold text-[#29182B]">
                  كلمة المرور
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="أدخل كلمة المرور"
                    className="h-11 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 pl-10 text-sm text-[#1E1B1C] focus:border-[#C5A059] focus:outline-none"
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 left-0 flex items-center px-3 text-[#595456] hover:text-[#29182B]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="h-11 w-full rounded-lg bg-[#29182B] text-sm font-semibold text-white transition-colors hover:bg-[#3C253F] disabled:opacity-60"
              >
                {authLoading ? 'جاري التحقق...' : 'تسجيل الدخول'}
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="mt-5 flex w-full items-center justify-center gap-1.5 text-xs font-medium text-[#595456] hover:text-[#29182B]"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>العودة إلى المتجر</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#EAEAEA] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl min-w-0 items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <BrandLogo brandName={siteContent.brandName} size="sm" align="center" />
            <span className="hidden text-[#EAEAEA] sm:inline">|</span>
            <span className="hidden truncate text-sm font-medium text-[#595456] sm:inline">لوحة الإدارة</span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-medium text-[#29182B] hover:border-[#C5A059] sm:h-9 sm:px-3.5 whitespace-nowrap"
            >
              <span>عرض المتجر</span>
            </button>
            <button
              type="button"
              onClick={() => void logoutAdminDemo()}
              aria-label="تسجيل الخروج"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#E7B8C0] bg-[#FDF2F4] px-3 text-xs font-semibold text-[#9E3A4A] transition-colors hover:border-[#D99AA5] hover:bg-[#F9E4E8] sm:h-9 sm:px-3.5 whitespace-nowrap"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">تسجيل الخروج</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-8 pb-16 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar Nav — sticky on desktop with natural page scroll */}
        <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-3 lg:self-start">
          <nav
            aria-label="قائمة الإدارة"
            className="flex gap-2 overflow-x-auto pb-2 smooth-scroll lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              const badgeCount =
                tab.id === 'orders'
                  ? newOrdersCount
                  : tab.id === 'messages'
                  ? newMessagesCount
                  : 0;
              const showBadge = badgeCount > 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`flex h-11 shrink-0 items-center justify-between gap-2.5 rounded-xl px-4 text-sm font-medium transition-colors lg:h-auto lg:py-3 whitespace-nowrap ${
                    active
                      ? 'bg-[#29182B] text-white'
                      : showBadge
                      ? 'border border-[#BFDBFE] bg-[#EFF6FF] text-[#29182B] hover:border-[#2563EB]'
                      : 'border border-[#EAEAEA] bg-white text-[#1E1B1C] hover:border-[#C5A059]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#C5A059]' : showBadge ? 'text-[#2563EB]' : 'text-[#595456]'}`} />
                    <span>{tab.label}</span>
                  </span>
                  {showBadge && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#BFDBFE] bg-white px-2 py-0.5 text-[11px] font-bold text-[#2563EB] tabular-nums">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2563EB] opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2563EB]" />
                      </span>
                      <span>{badgeCount}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Panel */}
        <main className="min-w-0 lg:col-span-9">
          {newOrdersCount > 0 && activeTab !== 'orders' && (
            <button
              type="button"
              onClick={() => {
                setActiveTab('orders');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="mb-6 flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 text-right transition-colors hover:border-[#2563EB] hover:bg-[#DBEAFE]"
            >
              <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#1E3A8A]">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2563EB] opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                </span>
                <Bell className="h-4 w-4 shrink-0 text-[#2563EB]" />
                <span>
                  {newOrdersCount === 1
                    ? 'لديك طلب جديد واحد بانتظار المراجعة والتأكيد'
                    : `لديك ${newOrdersCount} طلبات جديدة بانتظار المراجعة والتأكيد`}
                </span>
              </span>
              <span className="text-xs font-semibold text-[#2563EB] underline underline-offset-4">
                عرض الطلبات الجديدة
              </span>
            </button>
          )}
          {newMessagesCount > 0 && activeTab !== 'messages' && (
            <button
              type="button"
              onClick={() => {
                setActiveTab('messages');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="mb-6 flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6D9BE] bg-[#FBF8F1] px-4 py-3 text-right transition-colors hover:border-[#C5A059] hover:bg-[#F5EFE0]"
            >
              <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#29182B]">
                <Mail className="h-4 w-4 shrink-0 text-[#C5A059]" />
                <span>
                  {newMessagesCount === 1
                    ? 'لديك رسالة عميل جديدة غير مقروءة'
                    : `لديك ${newMessagesCount} رسائل عملاء جديدة`}
                </span>
              </span>
              <span className="text-xs font-semibold text-[#29182B] underline underline-offset-4">
                عرض الرسائل
              </span>
            </button>
          )}
          {activeTab === 'overview' && (
            <AdminOverview
              onGoToTab={(tab) => {
                setActiveTab(tab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenOrder={(orderId) => {
                setPendingOrderId(orderId);
                setActiveTab('orders');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
          {activeTab === 'products' && <AdminProducts />}
          {activeTab === 'categories' && <AdminCategories />}
          {activeTab === 'orders' && (
            <AdminOrders
              initialSelectedOrderId={pendingOrderId}
              onClearInitialSelection={() => setPendingOrderId(null)}
            />
          )}
          {activeTab === 'messages' && <AdminMessages />}
          {activeTab === 'content' && (
            <AdminContent
              onOpenSecurity={() => {
                setActiveTab('security');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
          {activeTab === 'security' && (
            <AdminSecuritySettings
              onPasswordChanged={(message) => {
                setReauthNotice(message);
                setPassword('');
                setActiveTab('overview');
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
