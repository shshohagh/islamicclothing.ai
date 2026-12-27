import React from 'react';
import {
  ArrowRight,
  Award,
  ChevronRight,
  Headphones,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { STORE_CATEGORIES } from '../data/catalog';
import { StoreImage } from './BrandVisuals';

const CRAFT_PRINCIPLES = [
  {
    number: '01.',
    title: 'Natural Breathable Fibers',
    description:
      'We source long-staple combed cotton, Belgian flax linen blends, and matte Korean Nida crepe selected for all-day comfort across warm and temperate climates.',
  },
  {
    number: '02.',
    title: 'Thoughtful Tailoring',
    description:
      'Every collar, placket, cuff seam, and side slit is patterned for relaxed dignity and effortless movement during daily routines, prayer, and celebratory gatherings.',
  },
  {
    number: '03.',
    title: 'Worldwide Reliability',
    description:
      'Each order is carefully inspected, neatly folded in protective packaging, and dispatched with tracked international shipping and 30-day easy returns.',
  },
];

const CORE_VALUES = [
  {
    icon: Award,
    title: 'Premium Quality',
    description:
      'Small-batch quality checks on stitching density, button durability, and colorfast natural weaves before any garment leaves our studio.',
  },
  {
    icon: Truck,
    title: 'Fast & Reliable Shipping',
    description:
      'Tracked delivery to doorsteps across North America, Europe, the Middle East, and Asia with complimentary shipping on orders over $50.',
  },
  {
    icon: Headphones,
    title: 'Dedicated Support',
    description:
      'Responsive sizing guidance, order tracking help, and straightforward exchange assistance from specialists who know every cut.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Shopping',
    description:
      'Encrypted checkout flows, transparent pricing with no hidden duties surprises, and flexible payment options including Cash on Delivery.',
  },
];

export const AboutPage: React.FC = () => {
  const { navigateTo } = useStore();

  return (
    <div className="bg-[#FAF8F3]">
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#E6E0D2] bg-[#F4F0E6]/60">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 text-xs text-[#5A655E]">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="hover:text-[#133D2D] transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[#9AA59F]" aria-hidden="true" />
          <span className="text-[#14261E] font-medium" aria-current="page">
            About
          </span>
        </div>
      </div>

      {/* Editorial Split Hero */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C99D44]">
              Our Story
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#14261E] leading-[1.18]">
              Crafted for Comfort, Dignity &amp; Timeless Grace
            </h1>
            <p className="text-sm sm:text-base text-[#4A5650] leading-relaxed">
              Islamic Clothing Store.com began with a straightforward conviction:
              modest clothing should feel as refined and breathable on a busy
              weekday as it does at Jumu&rsquo;ah or Eid celebrations.
            </p>
            <p className="text-sm text-[#4A5650] leading-relaxed">
              Working alongside skilled tailors and heritage mills, we design
              enduring wardrobe foundations—classic thobes, structured kurtas,
              woven linen Panjabis, fluid abayas, and featherlight hijabs—that
              honor tradition without sacrificing modern practicality.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigateTo('shop')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
              >
                <span>Explore Collection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo('contact')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#133D2D] text-[#133D2D] text-sm font-semibold hover:bg-[#EFEADF] transition-colors cursor-pointer"
              >
                <span>Contact Our Team</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E6E0D2] bg-[#EFEADF]">
              <StoreImage
                src="/src/assets/images/editorial_lifestyle_thobe_1795833513065.jpg"
                alt="Tailored white Al-Noor thobe in warm sunlit courtyard"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Craft Philosophy */}
      <section className="border-y border-[#E6E0D2] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-16 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C99D44]">
              Our Craft
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14261E]">
              Three Principles Behind Every Garment
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {CRAFT_PRINCIPLES.map((item) => (
              <div
                key={item.number}
                className="space-y-3 border-t border-[#E6E0D2] pt-5"
              >
                <span className="font-serif text-2xl font-bold text-[#C99D44] tabular-nums">
                  {item.number}
                </span>
                <h3 className="font-serif text-lg font-bold text-[#14261E]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#4A5650] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-16 space-y-10">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C99D44]">
            Why Choose Us
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14261E]">
            Built Around Trust &amp; Everyday Ease
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CORE_VALUES.map((value) => {
            const Icon = value.icon;
            return (
              <div
                key={value.title}
                className="bg-white border border-[#E6E0D2] rounded-xl p-6 space-y-3"
              >
                <div className="w-10 h-10 rounded-full bg-[#133D2D]/10 text-[#133D2D] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-base font-bold text-[#14261E]">
                  {value.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#4A5650] leading-relaxed">
                  {value.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Signature Collections Showcase */}
      <section className="border-t border-[#E6E0D2] bg-[#F4F0E6]/70">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-16 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C99D44]">
                What We Make
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14261E]">
                Our Signature Wardrobes
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('shop')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#133D2D] hover:text-[#194E3A] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <span>Shop All Categories</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {STORE_CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => navigateTo('shop', { category: category.name })}
                className="group text-left bg-white border border-[#E6E0D2] rounded-xl overflow-hidden hover:border-[#133D2D] transition-colors cursor-pointer flex flex-col"
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-[#EFEADF]">
                  <StoreImage
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-3.5 space-y-1 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-sm font-bold text-[#14261E] group-hover:text-[#133D2D]">
                      {category.shortLabel}
                    </h3>
                    <p className="text-xs text-[#5A655E] leading-relaxed mt-1">
                      {category.description}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA Banner */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="bg-[#113B2B] text-[#FAF8F3] rounded-2xl px-6 sm:px-10 py-10 sm:py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              Ready to Refresh Your Modest Wardrobe?
            </h2>
            <p className="text-sm text-[#D6E0DA] leading-relaxed">
              Browse breathable seasonal essentials or reach out to our team for
              personalized sizing and fabric recommendations.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('shop')}
              className="px-6 py-3 rounded-lg bg-[#E2BA64] text-[#14261E] text-sm font-semibold hover:bg-[#ECCB7D] transition-colors cursor-pointer"
            >
              Shop Collection
            </button>
            <button
              type="button"
              onClick={() => navigateTo('contact')}
              className="px-6 py-3 rounded-lg border border-[#FAF8F3]/40 text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
            >
              Get in Touch
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
