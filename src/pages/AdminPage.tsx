import React, { useState } from 'react';
import {
  ArrowRight,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Package,
  Settings2,
  ShoppingCart,
} from 'lucide-react';
import { AdminCategories } from '../components/admin/AdminCategories';
import { AdminContent } from '../components/admin/AdminContent';
import { AdminOrders } from '../components/admin/AdminOrders';
import { AdminOverview } from '../components/admin/AdminOverview';
import { AdminProducts } from '../components/admin/AdminProducts';
import { BrandLogo } from '../components/BrandLogo';
import { useStore } from '../context/StoreContext';

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'content';

const TABS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'لوحة المعلومات', icon: LayoutDashboard },
  { id: 'products', label: 'المنتجات', icon: Package },
  { id: 'categories', label: 'التصنيفات', icon: FolderKanban },
  { id: 'orders', label: 'الطلبات', icon: ShoppingCart },
  { id: 'content', label: 'محتوى الموقع', icon: Settings2 },
];

export function AdminPage() {
  const { isAdminAuthenticated, loginAdminDemo, logoutAdminDemo, navigate, siteContent } =
    useStore();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [managerName, setManagerName] = useState('مدير المتجر');

  if (!isAdminAuthenticated) {
    const handleDemoEnter = (e: React.FormEvent) => {
      e.preventDefault();
      loginAdminDemo(managerName.trim() || 'مدير المتجر');
    };

    return (
      <div className="flex min-h-[82vh] items-center justify-center bg-white px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-[#EAEAEA] bg-white p-8 shadow-sm">
          <div className="flex flex-col items-center text-center">
            <BrandLogo brandName={siteContent.brandName} size="lg" align="center" />
            <h1 className="mt-5 text-xl font-semibold text-[#29182B]">بوابة لوحة الإدارة</h1>
            <p className="mt-2 text-xs leading-relaxed text-[#595456]">
              هذه نسخة أولية تجريبية بدون قاعدة بيانات أو مصادقة خادم حقيقية. يمكنك الدخول لمعاينة
              إدارة المنتجات والتصنيفات والطلبات ومحتوى الموقع محلياً.
            </p>
          </div>

          <form onSubmit={handleDemoEnter} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-xs font-semibold text-[#29182B]">الاسم المعروض داخل الجلسة</span>
              <input
                type="text"
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                placeholder="مدير المتجر"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#EAEAEA] bg-white px-4 text-sm focus:border-[#C5A059] focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="h-11 w-full rounded-lg bg-[#29182B] text-sm font-semibold text-white transition-colors hover:bg-[#3C253F]"
            >
              دخول تجريبي إلى لوحة الإدارة
            </button>
          </form>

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
              onClick={logoutAdminDemo}
              aria-label="تسجيل الخروج"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#595456] hover:bg-[#FFFFFF] hover:text-[#9E4554] sm:h-9 sm:px-3 whitespace-nowrap"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar Nav */}
        <aside className="min-w-0 lg:col-span-3">
          <nav aria-label="قائمة الإدارة" className="flex gap-2 overflow-x-auto pb-2 smooth-scroll lg:flex-col lg:overflow-visible lg:pb-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex h-11 shrink-0 items-center gap-2.5 rounded-xl px-4 text-sm font-medium transition-colors lg:h-auto lg:py-3 whitespace-nowrap ${
                    active
                      ? 'bg-[#29182B] text-white'
                      : 'bg-white text-[#1E1B1C] border border-[#EAEAEA] hover:border-[#C5A059]'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#C5A059]' : 'text-[#595456]'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <p className="mt-6 rounded-xl border border-[#EAEAEA] bg-white p-4 text-xs leading-relaxed text-[#595456]">
            جميع التعديلات والطلبات هنا تجريبية ومحفوظة محلياً داخل متصفحك فقط، وليست مشتركة بين
            الأجهزة.
          </p>
        </aside>

        {/* Active Panel */}
        <main className="min-w-0 lg:col-span-9">
          {activeTab === 'overview' && <AdminOverview onGoToTab={setActiveTab} />}
          {activeTab === 'products' && <AdminProducts />}
          {activeTab === 'categories' && <AdminCategories />}
          {activeTab === 'orders' && <AdminOrders />}
          {activeTab === 'content' && <AdminContent />}
        </main>
      </div>
    </div>
  );
}
