/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { AboutPage } from './components/AboutPage';
import { AccountDrawer } from './components/AccountDrawer';
import { BlogPage } from './components/BlogPage';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutPage } from './components/CheckoutPage';
import { ContactPage } from './components/ContactPage';
import { EditorialSections } from './components/EditorialSections';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroAndCategories } from './components/HeroAndCategories';
import {
  BlogArticleModal,
  CarePolicyModal,
  CustomerCareTopic,
  TrackOrderModal,
} from './components/InfoAndSupportModals';
import { Navbar } from './components/Navbar';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductDetailsPage } from './components/ProductDetailsPage';
import { ShopPage } from './components/ShopPage';
import { SizeGuideModal } from './components/SizeGuideModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { StoreProvider, useStore } from './context/StoreContext';
import { BlogPost } from './types/store';

const StoreToast: React.FC = () => {
  const { toast, dismissToast } = useStore();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#14261E] text-[#FAF8F3] px-4 py-3 rounded-xl shadow-lg border border-[#2A493A] flex items-center gap-3 text-xs sm:text-sm"
    >
      {toast.tone === 'success' ? (
        <CheckCircle2 className="w-4 h-4 text-[#E2BA64] shrink-0" />
      ) : (
        <Info className="w-4 h-4 text-[#E2BA64] shrink-0" />
      )}
      <span className="flex-1">{toast.text}</span>
      <button
        type="button"
        onClick={dismissToast}
        className="p-1 text-[#C7D3CC] hover:text-white cursor-pointer"
        aria-label="Dismiss notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

const StorefrontLayout: React.FC = () => {
  const { currentPage } = useStore();
  const [activeBlogPost, setActiveBlogPost] = useState<BlogPost | null>(null);
  const [careTopic, setCareTopic] = useState<CustomerCareTopic | null>(null);
  const [trackOpen, setTrackOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#14261E]">
      <Navbar />

      <main className="flex-1">
        {currentPage === 'shop' ? (
          <ShopPage />
        ) : currentPage === 'product' ? (
          <ProductDetailsPage />
        ) : currentPage === 'checkout' ? (
          <CheckoutPage />
        ) : currentPage === 'about' ? (
          <AboutPage />
        ) : currentPage === 'blog' ? (
          <BlogPage onSelectBlogPost={(post) => setActiveBlogPost(post)} />
        ) : currentPage === 'contact' ? (
          <ContactPage
            onOpenCare={(topic) => setCareTopic(topic)}
            onOpenTrackOrder={() => setTrackOpen(true)}
          />
        ) : (
          <>
            <HeroAndCategories />
            <ProductCatalog />
            <EditorialSections
              onSelectBlogPost={(post) => setActiveBlogPost(post)}
            />
          </>
        )}
      </main>

      <Footer
        onOpenCare={(topic) => setCareTopic(topic)}
        onOpenTrackOrder={() => setTrackOpen(true)}
      />

      <CartDrawer />
      <WishlistDrawer />
      <AccountDrawer />
      <ProductDetailModal />
      <SizeGuideModal />
      <BlogArticleModal
        post={activeBlogPost}
        onClose={() => setActiveBlogPost(null)}
      />
      <CarePolicyModal
        topic={careTopic}
        onClose={() => setCareTopic(null)}
      />
      <TrackOrderModal open={trackOpen} onClose={() => setTrackOpen(false)} />
      <StoreToast />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StorefrontLayout />
      </StoreProvider>
    </ErrorBoundary>
  );
}
