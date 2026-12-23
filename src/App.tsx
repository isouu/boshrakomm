import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { OfflineBanner } from './components/OfflineBanner';
import { Toast } from './components/Toast';
import { StoreProvider, useStore } from './context/StoreContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { CartPage } from './pages/CartPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductsPage } from './pages/ProductsPage';
import { TermsPage } from './pages/TermsPage';
import { WishlistPage } from './pages/WishlistPage';

function AppShell() {
  const { route, isAdminAuthenticated } = useStore();

  const renderPage = () => {
    switch (route.name) {
      case 'home':
        return <HomePage />;
      case 'products':
        return (
          <ProductsPage
            key={`${route.categorySlug || 'all'}-${route.brand || 'all'}-${route.filter || 'all'}`}
          />
        );
      case 'product':
        return <ProductDetailPage key={route.slug} />;
      case 'categories':
        return <CategoriesPage />;
      case 'wishlist':
        return <WishlistPage />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'terms':
        return <TermsPage />;
      case 'faq':
        return <FaqPage />;
      case 'admin':
        return <AdminPage />;
      case 'not-found':
        return <NotFoundPage />;
    }
  };

  const isStandaloneAdmin = route.name === 'admin' && isAdminAuthenticated;

  return (
    <div dir="rtl" className="flex min-h-screen flex-col overflow-x-clip bg-white text-[#1E1B1C]">
      {!isStandaloneAdmin && <Navbar />}
      {!isStandaloneAdmin && <OfflineBanner />}
      <main className="min-w-0 flex-1">
        <ErrorBoundary key={route.name} scope="page">
          {renderPage()}
        </ErrorBoundary>
      </main>
      {!isStandaloneAdmin && <Footer />}
      <CartDrawer />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
