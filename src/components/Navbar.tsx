import React, { useState } from 'react';
import {
  Heart,
  Menu,
  RotateCcw,
  Search,
  ShoppingBag,
  Star,
  Truck,
  WifiOff,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { MosqueBrandLogo } from './BrandVisuals';

interface NavbarProps {
  onOpenContact: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenContact }) => {
  const {
    cartCount,
    setIsCartOpen,
    wishlistCount,
    setIsWishlistOpen,
    searchQuery,
    setSearchQuery,
    setShowAllProducts,
    isOffline,
  } = useStore();
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavJump = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowAllProducts(true);
    setSearchOpen(false);
    handleNavJump('shop');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#E6E0D2]">
      {/* Slim Dismissible Announcement Bar (<= 36px) */}
      {showAnnouncement && (
        <div className="bg-[#113B2B] text-[#F7F4EC] px-4 py-1.5 text-[11px] sm:text-xs">
          <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-2">
            <div className="flex-1 flex items-center justify-center gap-4 sm:gap-8 overflow-hidden whitespace-nowrap">
              <span className="inline-flex items-center gap-1.5 shrink-0">
                <Truck className="w-3.5 h-3.5 text-[#E2BA64]" />
                <span>Free Shipping Worldwide</span>
              </span>
              <span className="hidden sm:inline text-[#E2BA64]/40" aria-hidden="true">
                |
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 shrink-0">
                <RotateCcw className="w-3.5 h-3.5 text-[#E2BA64]" />
                <span>30 Days Easy Return</span>
              </span>
              <span className="hidden md:inline text-[#E2BA64]/40" aria-hidden="true">
                |
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 shrink-0">
                <Star className="w-3.5 h-3.5 text-[#E2BA64] fill-[#E2BA64]" />
                <span>Trusted by Millions</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAnnouncement(false)}
              className="p-1 text-[#F7F4EC]/75 hover:text-white transition-colors shrink-0"
              aria-label="Dismiss announcement"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Offline Banner when real browser offline event fires */}
      {isOffline && (
        <div className="bg-amber-900 text-amber-50 px-4 py-1.5 text-xs flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>Offline mode — browsing cached catalog. Checkout requires an internet connection.</span>
        </div>
      )}

      {/* 3-Zone Top Bar Contract */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavJump('home');
          }}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133D2D] rounded-md py-1"
        >
          <MosqueBrandLogo className="w-8 h-8 shrink-0" />
          <span className="font-serif text-base sm:text-lg font-bold tracking-tight text-[#14261E] whitespace-nowrap">
            Islamic Clothing Store.com
          </span>
        </a>

        {/* Zone 2: 5 Clean Single-Line Nav Links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-3.5 lg:gap-6 text-xs lg:text-sm font-medium text-[#3D4B43]"
        >
          <button
            type="button"
            onClick={() => handleNavJump('home')}
            className="hover:text-[#133D2D] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNavJump('shop')}
            className="hover:text-[#133D2D] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
          >
            Shop
          </button>
          <button
            type="button"
            onClick={() => handleNavJump('about')}
            className="hover:text-[#133D2D] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleNavJump('blog')}
            className="hover:text-[#133D2D] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
          >
            Blog
          </button>
          <button
            type="button"
            onClick={onOpenContact}
            className="hover:text-[#133D2D] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
          >
            Contact
          </button>
        </nav>

        {/* Zone 3: Inline Search Input, Wishlist & Bag Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Filter product catalog"
            className="hidden sm:flex items-center relative w-36 md:w-36 lg:w-52"
          >
            <Search
              className="w-4 h-4 text-[#5A655E] absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                const value = e.target.value;
                setSearchQuery(value);
                if (value.trim()) {
                  setShowAllProducts(true);
                }
              }}
              placeholder="Search thobe, abaya..."
              aria-label="Search products by name or category"
              className="w-full bg-white border border-[#E6E0D2] rounded-lg pl-9 pr-8 py-2 text-xs text-[#14261E] placeholder:text-[#5A655E]/75 focus:outline-none focus:border-[#133D2D] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 p-1 text-[#5A655E] hover:text-[#14261E] cursor-pointer"
                aria-label="Clear search query"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="sm:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-[#14261E] hover:bg-[#EFEADF] transition-colors cursor-pointer"
            aria-label="Toggle mobile search"
            aria-expanded={searchOpen}
          >
            <Search className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setIsWishlistOpen(true)}
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-[#E6E0D2] bg-white text-[#14261E] hover:border-[#133D2D] hover:bg-[#FAF8F3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={`Open wishlist with ${wishlistCount} saved items`}
          >
            <Heart
              className={`w-4 h-4 ${
                wishlistCount > 0
                  ? 'text-[#9F1239] fill-[#9F1239]'
                  : 'text-[#14261E]'
              }`}
            />
            <span className="hidden md:inline text-xs font-semibold">
              Wishlist
            </span>
            {wishlistCount > 0 && (
              <span className="text-xs font-semibold tabular-nums text-[#5A655E]">
                ({wishlistCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative min-w-[40px] min-h-[40px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#133D2D] text-[#FAF8F3] hover:bg-[#194E3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={`Open shopping bag with ${cartCount} items`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="text-xs font-semibold tabular-nums">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-[#14261E] hover:bg-[#EFEADF] transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Expandable Search Bar */}
      {searchOpen && (
        <div className="sm:hidden border-t border-[#E6E0D2] bg-[#FAF8F3] px-4 py-3">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="flex items-center gap-2.5"
          >
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#5A655E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearchQuery(value);
                  if (value.trim()) {
                    setShowAllProducts(true);
                  }
                }}
                placeholder="Search thobe, kurta, abaya..."
                aria-label="Search products by name or category"
                className="w-full bg-white border border-[#E6E0D2] rounded-lg pl-9 pr-8 py-2 text-sm text-[#14261E] placeholder:text-[#5A655E]/70 focus:outline-none focus:border-[#133D2D]"
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#5A655E] hover:text-[#14261E]"
                  aria-label="Clear search query"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-[#133D2D] text-white rounded-lg hover:bg-[#194E3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Find
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E6E0D2] bg-[#FAF8F3] px-4 py-3 flex flex-col gap-1"
        >
          {[
            { label: 'Home', id: 'home' },
            { label: 'Shop', id: 'shop' },
            { label: 'About', id: 'about' },
            { label: 'Blog', id: 'blog' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavJump(item.id)}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#14261E] hover:bg-[#EFEADF] transition-colors"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setIsWishlistOpen(true);
            }}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#14261E] hover:bg-[#EFEADF] transition-colors flex items-center justify-between"
          >
            <span>Wishlist</span>
            <span className="text-xs text-[#5A655E] tabular-nums">
              {wishlistCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenContact();
            }}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#14261E] hover:bg-[#EFEADF] transition-colors"
          >
            Contact
          </button>
        </nav>
      )}
    </header>
  );
};
