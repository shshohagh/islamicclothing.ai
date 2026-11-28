import React from 'react';
import {
  ArrowRight,
  Globe,
  HeartHandshake,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { STORE_CATEGORIES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ProductCategory } from '../types/store';
import { StoreImage } from './BrandVisuals';

export const HeroAndCategories: React.FC = () => {
  const { setSelectedCategory, setShowAllProducts, setSearchQuery } =
    useStore();

  const handleShopNow = () => {
    setSelectedCategory(ProductCategory.ALL);
    setSearchQuery('');
    const el = document.getElementById('shop');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCategoryClick = (category: ProductCategory) => {
    setSelectedCategory(category);
    setShowAllProducts(true);
    setSearchQuery('');
    const el = document.getElementById('shop');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBrowseAll = () => {
    setSelectedCategory(ProductCategory.ALL);
    setShowAllProducts(true);
    setSearchQuery('');
    const el = document.getElementById('shop');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Hero Section */}
      <section
        id="home"
        className="relative overflow-hidden bg-gradient-to-b from-[#FAF8F3] to-[#F3EFE4] border-b border-[#E6E0D2]"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <p className="text-sm sm:text-base font-medium text-[#3D4B43]">
              Modest. Elegant. Timeless.
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold leading-[1.08] tracking-tight text-[#14261E] [text-wrap:balance]">
              Islamic Clothing{' '}
              <span className="text-[#C99D44] block sm:inline">
                for Every You
              </span>
            </h1>
            <p className="text-base sm:text-lg text-[#4E5A53] leading-relaxed max-w-lg">
              Discover premium Islamic clothing crafted for comfort, dignity,
              and effortless style across daily wear and special occasions.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleShopNow}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleBrowseAll}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-[#D4CCB8] bg-white/80 text-[#14261E] text-sm font-medium hover:bg-white hover:border-[#133D2D] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Browse Collection</span>
              </button>
            </div>
          </div>

          {/* Right Garment Showcase Column */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[480px] aspect-[4/3] sm:aspect-[5/4] rounded-2xl overflow-hidden border border-[#E6E0D2] bg-[#EDE7D9] shadow-sm">
              <StoreImage
                src="/src/assets/images/hero_emerald_kurta_1795833509516.jpg"
                alt="Tailored deep emerald mandarin-collar kurta hanging on wooden hanger against sunlit arch wall"
                className="w-full h-full object-cover object-center"
                fallbackLabel="Emerald Mandarin Kurta"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Trust Strip (Full-Width Row Below Hero) */}
      <section
        aria-label="Store Guarantees"
        className="bg-white border-b border-[#E6E0D2]"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {[
            {
              icon: HeartHandshake,
              label: 'Premium Quality',
              detail: 'Breathable combed cotton & crepe',
            },
            {
              icon: Globe,
              label: 'Worldwide Shipping',
              detail: 'Free express delivery over $50',
            },
            {
              icon: RotateCcw,
              label: 'Easy Returns',
              detail: '30-day hassle-free exchanges',
            },
            {
              icon: ShieldCheck,
              label: 'Secure Payments',
              detail: 'Card & Cash on Delivery',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className={`flex items-center gap-3.5 py-1 ${
                  idx > 0 ? 'md:border-l md:border-[#EFEADF] md:pl-6' : ''
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-[#F3EFE4] border border-[#E6E0D2] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#133D2D]" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#14261E] truncate">
                    {item.label}
                  </p>
                  <p className="text-xs text-[#5A655E] truncate">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Shop by Category — "Find Your Perfect Style" */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="text-center space-y-2 mb-10">
          <div className="flex items-center justify-center gap-3 text-xs font-medium text-[#5A655E]">
            <span className="h-px w-8 bg-[#C99D44]/60" aria-hidden="true" />
            <span>Shop by Category</span>
            <span className="h-px w-8 bg-[#C99D44]/60" aria-hidden="true" />
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#14261E] [text-wrap:balance]">
            Find Your Perfect Style
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {STORE_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => handleCategoryClick(category.name)}
              className="group text-left bg-white rounded-xl border border-[#E6E0D2] overflow-hidden hover:border-[#133D2D]/50 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133D2D]"
            >
              <div className="aspect-[3/4] w-full overflow-hidden bg-[#F3EFE4]">
                <StoreImage
                  src={category.image}
                  alt={category.shortLabel}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                  fallbackLabel={category.shortLabel}
                />
              </div>
              <div className="p-3.5 text-center border-t border-[#F0ECE1]">
                <span className="block font-serif text-sm sm:text-base font-semibold text-[#14261E] group-hover:text-[#133D2D] transition-colors">
                  {category.shortLabel}
                </span>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-9 text-center">
          <button
            type="button"
            onClick={handleBrowseAll}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Browse All Categories</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </>
  );
};
