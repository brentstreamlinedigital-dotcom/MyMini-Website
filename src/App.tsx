import React, { useState } from 'react';
import { Navigation } from './components/Navigation';
import { Footer } from './components/Footer';
import { HomeView } from './views/HomeView';
import { GalleryView } from './views/GalleryView';
import { HowItWorksView } from './views/HowItWorksView';
import { PricingView } from './views/PricingView';
import { FaqView } from './views/FaqView';
import { ContactView } from './views/ContactView';
import { AdminView } from './views/AdminView';
import { Configurator } from './components/Configurator';
import { PartnersView } from './views/PartnersView';
import { BlogView } from './views/BlogView';
import { SupportHubView } from './views/SupportHubView';
import { ExitIntentModal } from './components/ExitIntentModal';
import { PreLaunchModal } from './components/PreLaunchModal';
import { LoadingScreen } from './components/LoadingScreen';
import { PromoBanner } from './components/PromoBanner';
import { OrderTracker } from './components/OrderTracker';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { CartItem, CategoryType, SizeTier } from './types';
import { SAMPLE_CART_ITEMS } from './data/mockData';

const VIEW_PATHS: Record<string, string> = {
  home: '/',
  'how-it-works': '/how-it-works',
  gallery: '/gallery',
  pricing: '/pricing',
  faq: '/faq',
  orders: '/track-order',
  partners: '/partners',
  blog: '/news',
  support: '/support',
  contact: '/custom-request',
  create: '/create',
  admin: '/admin',
};

function viewFromPath(pathname: string): string {
  if (pathname.startsWith('/news')) return 'blog';
  const found = Object.entries(VIEW_PATHS).find(([, path]) => path === pathname);
  return found ? found[0] : 'home';
}

export default function App() {
  const [currentView, setCurrentView] = useState<string>(() => viewFromPath(window.location.pathname));

  const navigateTo = (view: string) => {
    setCurrentView(view);
    const targetPath = VIEW_PATHS[view] || '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  React.useEffect(() => {
    const onPopState = () => setCurrentView(viewFromPath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  React.useEffect(() => {
    if (window.location.pathname !== '/admin') {
      fetch('/api/analytics/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'page_view' }),
      }).catch(() => {});
    }
  }, []);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [activeTrackingNumber, setActiveTrackingNumber] = useState<string>('MM-84920');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleAddToCart = (item: CartItem) => {
    setCartItems((prev) => [item, ...prev]);
    setIsCartOpen(true);
    showToast(`Added "${item.title}" to commissions cart`);
  };

  const handleRemoveFromCart = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleOrderSuccess = (orderNumber: string) => {
    setActiveTrackingNumber(orderNumber);
    setCartItems([]);
    showToast(`Commission #${orderNumber} successfully booked!`);
  };

  const handleSelectSizeFromPricing = (_size: SizeTier) => {
    setCurrentView('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartCreate = () => {
    setCurrentView('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfigureCategory = (_category: CategoryType) => {
    setCurrentView('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#111111] selection:bg-[#FF6801] selection:text-white font-body relative">
      <PromoBanner onApplyAndStart={handleStartCreate} />
      <LoadingScreen />
      {/* Sticky Navigation Header */}
      <Navigation
        currentView={currentView}
        onNavigate={navigateTo}
        cartCount={cartItems.length}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {currentView === 'home' && (
          <HomeView
            onNavigate={(view) => {
              setCurrentView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAddToCart={handleAddToCart}
            onSelectGalleryItem={() => setCurrentView('gallery')}
          />
        )}

        {currentView === 'gallery' && (
          <GalleryView onConfigureCategory={handleConfigureCategory} />
        )}

        {currentView === 'how-it-works' && (
          <HowItWorksView
            onNavigateToCreate={() => {
              setCurrentView('home');
              setTimeout(() => {
                const el = document.getElementById('create');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
          />
        )}

        {currentView === 'pricing' && (
          <PricingView onSelectSize={handleSelectSizeFromPricing} />
        )}

        {currentView === 'faq' && (
          <FaqView
            onNavigateToContact={() => setCurrentView('contact')}
            onNavigateToCreate={() => {
              setCurrentView('home');
              setTimeout(() => {
                const el = document.getElementById('create');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
          />
        )}

        {currentView === 'orders' && (
          <div className="pt-24 pb-16">
            <OrderTracker initialOrderNumber={activeTrackingNumber} />
          </div>
        )}

        {currentView === 'contact' && <ContactView />}
        {currentView === 'partners' && <PartnersView />}
        {currentView === 'blog' && <BlogView onStartCreate={handleStartCreate} />}
        {currentView === 'support' && <SupportHubView onNavigate={navigateTo} />}
        {currentView === 'admin' && <AdminView />}
        {currentView === 'create' && (
          <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
            <Configurator onAddToCart={handleAddToCart} />
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer
        onNavigate={navigateTo}
      />
      <PreLaunchModal onStartNow={handleStartCreate} />
      <ExitIntentModal />

      {/* Sliding Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemoveItem={handleRemoveFromCart}
        onProceedToCheckout={handleProceedToCheckout}
        onNavigateToCreate={() => {
          setIsCartOpen(false);
          setCurrentView('home');
          setTimeout(() => {
            const el = document.getElementById('create');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        onOrderSuccess={(orderNum) => {
          handleOrderSuccess(orderNum);
          setCurrentView('orders');
        }}
      />

      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#111111] text-white px-5 py-3 rounded-2xl shadow-2xl border border-white/15 text-xs font-bold font-brand flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-300">
          <div className="w-2.5 h-2.5 rounded-full bg-[#FF6801] animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
