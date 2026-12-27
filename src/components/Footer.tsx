import React from 'react';
import { Globe, Instagram, Mail, Share2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { MosqueBrandLogo } from './BrandVisuals';
import { CustomerCareTopic } from './InfoAndSupportModals';

interface FooterProps {
  onOpenCare: (topic: CustomerCareTopic) => void;
  onOpenTrackOrder: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenCare,
  onOpenTrackOrder,
}) => {
  const { openSizeGuide, navigateTo } = useStore();
  const scrollTo = (id: string) => {
    if (id === 'shop' || id === 'about' || id === 'blog' || id === 'contact') {
      navigateTo(id);
      return;
    }
    navigateTo('home', { sectionId: id });
  };

  return (
    <footer className="bg-[#0D2C20] text-[#E6ECE7]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Brand Column */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <MosqueBrandLogo className="w-9 h-9 shrink-0" />
            <span className="font-serif text-lg font-bold text-[#FAF8F3]">
              Islamic Clothing Store.com
            </span>
          </div>
          <p className="text-xs text-[#C7D3CC] leading-relaxed max-w-xs">
            Modest. Elegant. Timeless. Crafting breathable, dignified attire for
            everyday wear, Jumu&rsquo;ah, and celebratory gatherings worldwide.
          </p>
        </div>

        {/* Quick Links */}
        <div className="lg:col-span-3 space-y-3">
          <h3 className="font-serif text-sm font-bold text-[#FAF8F3]">
            Quick Links
          </h3>
          <ul className="space-y-2 text-xs text-[#C7D3CC]">
            <li>
              <button
                type="button"
                onClick={() => scrollTo('home')}
                className="hover:text-[#E2BA64] transition-colors cursor-pointer"
              >
                Home
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => scrollTo('shop')}
                className="hover:text-[#E2BA64] transition-colors cursor-pointer"
              >
                Shop
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => scrollTo('about')}
                className="hover:text-[#E2BA64] transition-colors cursor-pointer"
              >
                About
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => scrollTo('blog')}
                className="hover:text-[#E2BA64] transition-colors cursor-pointer"
              >
                Blog
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="hover:text-[#E2BA64] transition-colors cursor-pointer"
              >
                Contact
              </button>
            </li>
          </ul>
        </div>

        {/* Customer Care */}
        <div className="lg:col-span-3 space-y-3">
          <h3 className="font-serif text-sm font-bold text-[#FAF8F3]">
            Customer Care
          </h3>
          <ul className="space-y-2 text-xs text-[#C7D3CC]">
            <li>
              <button
                type="button"
                onClick={() => openSizeGuide()}
                className="hover:text-[#E2BA64] transition-colors cursor-pointer"
              >
                Size Guide
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenCare('faqs')}
                className="hover:text-[#E2BA64] transition-colors cursor-pointer"
              >
                FAQs
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenCare('shipping')}
                className="hover:text-[#E2BA64] transition-colors cursor-pointer"
              >
                Shipping Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenCare('returns')}
                className="hover:text-[#E2BA64] transition-colors cursor-pointer"
              >
                Return Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenTrackOrder}
                className="hover:text-[#E2BA64] transition-colors cursor-pointer"
              >
                Track Order
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="hover:text-[#E2BA64] transition-colors cursor-pointer"
              >
                Support
              </button>
            </li>
          </ul>
        </div>

        {/* Follow Us */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="font-serif text-sm font-bold text-[#FAF8F3]">
            Follow Us
          </h3>
          <div className="flex items-center gap-2.5">
            {[
              { label: 'Website', icon: Globe, action: () => scrollTo('home') },
              {
                label: 'Instagram',
                icon: Instagram,
                action: () => scrollTo('shop'),
              },
              {
                label: 'Email Support',
                icon: Mail,
                action: () => scrollTo('contact'),
              },
              {
                label: 'Community',
                icon: Share2,
                action: () => scrollTo('blog'),
              },
            ].map((social) => {
              const Icon = social.icon;
              return (
                <button
                  key={social.label}
                  type="button"
                  onClick={social.action}
                  aria-label={social.label}
                  className="w-8 h-8 rounded-full bg-[#184735] border border-[#275E48] flex items-center justify-center text-[#FAF8F3] hover:bg-[#E2BA64] hover:text-[#14261E] transition-colors cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-[#1A4735]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#A9BAB0]">
          <p>&copy; 2026 Islamic Clothing Store.com. All Rights Reserved.</p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenCare('privacy')}
              className="hover:text-[#FAF8F3] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <span aria-hidden="true">|</span>
            <button
              type="button"
              onClick={() => onOpenCare('terms')}
              className="hover:text-[#FAF8F3] transition-colors cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
