import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Gem,
  Headset,
  Lock,
  Mail,
  Star,
  Truck,
} from 'lucide-react';
import { BLOG_POSTS, TESTIMONIALS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { storeApi } from '../services/storeApi';
import { BlogPost, ProductCategory } from '../types/store';
import { isValidEmail } from '../utils/validation';
import {
  BlogVisualCard,
  HangingLanternsDecor,
  MosqueSilhouetteScene,
  StoreImage,
} from './BrandVisuals';

interface EditorialSectionsProps {
  onSelectBlogPost: (post: BlogPost) => void;
}

export const EditorialSections: React.FC<EditorialSectionsProps> = ({
  onSelectBlogPost,
}) => {
  const {
    applyPromoCode,
    setSelectedCategory,
    setShowAllProducts,
    setIsCartOpen,
  } = useStore();

  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [communityEmail, setCommunityEmail] = useState('');
  const [communityError, setCommunityError] = useState<string | null>(null);
  const [communityStatus, setCommunityStatus] = useState<string | null>(null);
  const [submittingCommunity, setSubmittingCommunity] = useState(false);

  const [footerBarEmail, setFooterBarEmail] = useState('');
  const [footerBarError, setFooterBarError] = useState<string | null>(null);
  const [footerBarStatus, setFooterBarStatus] = useState<string | null>(null);
  const [submittingFooterBar, setSubmittingFooterBar] = useState(false);

  const handleClaimFirstOrderOffer = async () => {
    await applyPromoCode('FIRST20');
    setSelectedCategory(ProductCategory.ALL);
    setShowAllProducts(true);
    const el = document.getElementById('shop');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleExploreCollection = () => {
    setSelectedCategory(ProductCategory.ALL);
    setShowAllProducts(true);
    const el = document.getElementById('shop');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const submitNewsletter = async (
    email: string,
    setError: (msg: string | null) => void,
    setStatus: (msg: string | null) => void,
    setLoading: (val: boolean) => void,
    clearInput: () => void
  ) => {
    setError(null);
    setStatus(null);
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address (e.g. name@domain.com).');
      return;
    }
    setLoading(true);
    try {
      const res = await storeApi.subscribeNewsletter(email);
      setStatus(res.message);
      clearInput();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Subscription failed. Please retry.'
      );
    } finally {
      setLoading(false);
    }
  };

  const currentReview = TESTIMONIALS[activeTestimonial];

  return (
    <>
      {/* Editorial Banner: Dress with Faith. Live with Dignity. */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-16">
        <div className="relative overflow-hidden rounded-2xl bg-[#133D2D] text-[#FAF8F3] border border-[#1E533E]">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 relative h-44 lg:h-full min-h-[180px]">
              <MosqueSilhouetteScene
                variant="sunset"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div className="space-y-2 max-w-md">
                <h2 className="font-display text-2xl sm:text-3xl font-bold leading-snug text-[#FAF8F3] [text-wrap:balance]">
                  Dress with Faith. Live with Dignity.
                </h2>
                <p className="text-sm text-[#D6DFD9]">
                  Premium Islamic Wear for a Better Tomorrow.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExploreCollection}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#FAF8F3] text-[#14261E] text-sm font-semibold hover:bg-[#EFEADF] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
              >
                <span>Explore Collection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us — Your Trusted Islamic Clothing Store */}
      <section
        id="about"
        className="bg-white border-y border-[#E6E0D2] py-14 sm:py-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-xs font-medium text-[#5A655E]">
                <span className="h-px w-8 bg-[#C99D44]/60" aria-hidden="true" />
                <span>Why Choose Us</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#14261E] [text-wrap:balance]">
                Your Trusted Islamic Clothing Store
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-2">
              {[
                {
                  icon: Gem,
                  title: 'Premium Quality',
                  desc: 'Finely stitched natural weaves',
                },
                {
                  icon: Truck,
                  title: 'Fast & Reliable Shipping',
                  desc: 'Tracked express delivery',
                },
                {
                  icon: Headset,
                  title: 'Dedicated Support',
                  desc: 'Sizing & order guidance',
                },
                {
                  icon: Lock,
                  title: 'Secure Shopping',
                  desc: 'Protected checkout flow',
                },
              ].map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="flex flex-col items-start gap-2.5"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#F3EFE4] border border-[#E6E0D2] flex items-center justify-center">
                      <Icon className="w-5 h-5 text-[#133D2D]" />
                    </div>
                    <h3 className="font-sans text-sm font-semibold text-[#14261E] leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-[#5A655E] leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-[#E6E0D2] bg-[#F3EFE4]">
              <StoreImage
                src="/src/assets/images/editorial_lifestyle_thobe_1795833513065.jpg"
                alt="Gentleman wearing a tailored white mandarin-collar thobe inside a sunlit limestone arch"
                className="w-full h-full object-cover object-center"
                fallbackLabel="Crafted for Comfort & Dignity"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Special Offer Banner — Get 20% OFF on Your First Order */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-14 pb-8">
        <div className="relative overflow-hidden rounded-2xl bg-[#133D2D] text-[#FAF8F3] px-6 py-10 sm:py-12 border border-[#1E533E]">
          {/* Decorative Islamic Arch on Left (desktop) */}
          <svg
            viewBox="0 0 180 200"
            className="hidden md:block absolute left-4 bottom-0 h-44 w-40 opacity-30 pointer-events-none"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M20 200V92C20 48 64 20 90 8C116 20 160 48 160 92V200"
              stroke="#E2BA64"
              strokeWidth="2"
            />
            <path
              d="M42 200V102C42 66 72 44 90 34C108 44 138 66 138 102V200"
              stroke="#E2BA64"
              strokeWidth="1.2"
            />
          </svg>

          {/* Hanging Brass Lanterns on Right */}
          <HangingLanternsDecor className="hidden sm:block absolute right-4 top-0 h-44 w-44 pointer-events-none opacity-90" />

          <div className="relative z-10 max-w-lg mx-auto text-center space-y-3">
            <p className="text-xs font-medium text-[#E2BA64] tracking-wide">
              Special Offer · Code FIRST20
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FAF8F3]">
              Get 20% OFF
            </h2>
            <p className="text-sm sm:text-base text-[#D6DFD9]">
              on Your First Order
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleClaimFirstOrderOffer}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#E2BA64] text-[#14261E] text-sm font-bold hover:bg-[#ECC97C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await applyPromoCode('FIRST20');
                  setIsCartOpen(true);
                }}
                className="inline-flex items-center px-4 py-3 rounded-lg border border-[#E2BA64]/40 text-[#FAF8F3] text-xs font-semibold hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Apply to Bag
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* From Our Blog — Latest Insights & Tips */}
      <section
        id="blog"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14"
      >
        <div className="text-center space-y-2 mb-10">
          <div className="flex items-center justify-center gap-3 text-xs font-medium text-[#5A655E]">
            <span className="h-px w-8 bg-[#C99D44]/60" aria-hidden="true" />
            <span>From Our Blog</span>
            <span className="h-px w-8 bg-[#C99D44]/60" aria-hidden="true" />
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#14261E] [text-wrap:balance]">
            Latest Insights &amp; Tips
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-xl border border-[#E6E0D2] overflow-hidden flex flex-col hover:border-[#133D2D]/40 hover:shadow-md transition-all duration-200"
            >
              <button
                type="button"
                onClick={() => onSelectBlogPost(post)}
                className="block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#133D2D]"
                aria-label={`Read article: ${post.title}`}
              >
                <BlogVisualCard type={post.visualType} />
              </button>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4 border-t border-[#F0ECE1]">
                <div className="space-y-2">
                  <p className="text-xs text-[#5A655E] flex items-center gap-1.5">
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTime}</span>
                  </p>
                  <h3 className="font-serif text-lg font-bold text-[#14261E] leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-sm text-[#5A655E] line-clamp-2">
                    {post.excerpt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectBlogPost(post)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#133D2D] hover:text-[#C99D44] transition-colors self-start cursor-pointer"
                >
                  <span>Read More</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* What Our Customers Say — Trusted by Thousands */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-16">
        <div className="text-center space-y-2 mb-8">
          <div className="flex items-center justify-center gap-3 text-xs font-medium text-[#5A655E]">
            <span className="h-px w-8 bg-[#C99D44]/60" aria-hidden="true" />
            <span>What Our Customers Say</span>
            <span className="h-px w-8 bg-[#C99D44]/60" aria-hidden="true" />
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#14261E] [text-wrap:balance]">
            Trusted by Thousands
          </h2>
        </div>

        <div className="relative max-w-2xl mx-auto">
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() =>
                setActiveTestimonial((prev) =>
                  prev === 0 ? TESTIMONIALS.length - 1 : prev - 1
                )
              }
              className="w-10 h-10 rounded-full bg-white border border-[#E6E0D2] flex items-center justify-center text-[#14261E] hover:border-[#133D2D] hover:bg-[#F3EFE4] transition-colors shrink-0 cursor-pointer"
              aria-label="Previous customer review"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex-1 bg-white rounded-2xl border border-[#E6E0D2] p-6 sm:p-8 shadow-sm">
              <span
                className="font-serif text-4xl leading-none text-[#C99D44] block mb-2"
                aria-hidden="true"
              >
                &ldquo;
              </span>
              <p className="text-sm sm:text-base text-[#14261E] leading-relaxed mb-6">
                {currentReview.quote}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#F0ECE1]">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#133D2D] text-[#FAF8F3] font-serif font-semibold text-sm flex items-center justify-center shrink-0">
                    {currentReview.initials}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#14261E]">
                      {currentReview.name}
                    </p>
                    <p className="text-xs text-[#5A655E]">
                      {currentReview.role} · {currentReview.location}
                    </p>
                  </div>
                </div>

                <div
                  className="flex items-center gap-1"
                  aria-label={`${currentReview.rating} out of 5 stars`}
                >
                  {Array.from({ length: currentReview.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-4 h-4 text-[#C99D44] fill-[#C99D44]"
                    />
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setActiveTestimonial((prev) =>
                  prev === TESTIMONIALS.length - 1 ? 0 : prev + 1
                )
              }
              className="w-10 h-10 rounded-full bg-white border border-[#E6E0D2] flex items-center justify-center text-[#14261E] hover:border-[#133D2D] hover:bg-[#F3EFE4] transition-colors shrink-0 cursor-pointer"
              aria-label="Next customer review"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Indicator Dots */}
          <div className="flex items-center justify-center gap-2 mt-5">
            {TESTIMONIALS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTestimonial(index)}
                aria-label={`View review from ${item.name}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  index === activeTestimonial
                    ? 'w-5 bg-[#C99D44]'
                    : 'w-2 bg-[#D4CCB8] hover:bg-[#133D2D]/40'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Join Our Community Dusk Banner */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-10">
        <div className="relative overflow-hidden rounded-2xl bg-[#133D2D] text-[#FAF8F3] border border-[#1E533E] grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 h-44 lg:h-full min-h-[190px]">
            <MosqueSilhouetteScene
              variant="twilight"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-7 sm:p-10 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF8F3]">
              Join Our Community
            </h2>
            <p className="text-sm text-[#D6DFD9] max-w-md">
              Be the first to know about new arrivals, seasonal fabric drops,
              and member-only offers.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitNewsletter(
                  communityEmail,
                  setCommunityError,
                  setCommunityStatus,
                  setSubmittingCommunity,
                  () => setCommunityEmail('')
                );
              }}
              noValidate
              className="space-y-2 max-w-md"
            >
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="email"
                  value={communityEmail}
                  onChange={(e) => {
                    setCommunityEmail(e.target.value);
                    if (communityError) setCommunityError(null);
                  }}
                  placeholder="Enter your email address"
                  aria-label="Community email address"
                  className="flex-1 bg-white text-[#14261E] placeholder:text-[#5A655E] rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E2BA64]"
                />
                <button
                  type="submit"
                  disabled={submittingCommunity}
                  className="px-6 py-3 rounded-lg bg-[#E2BA64] text-[#14261E] text-sm font-bold hover:bg-[#ECC97C] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {submittingCommunity ? 'Subscribing...' : 'Subscribe'}
                </button>
              </div>
              {communityError && (
                <p className="text-xs text-amber-200">{communityError}</p>
              )}
              {communityStatus && (
                <p className="text-xs text-emerald-200">{communityStatus}</p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Stay Connected Pre-Footer Strip (from mockup bottom-left) */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-12">
        <div className="bg-white rounded-2xl border border-[#E6E0D2] p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#F3EFE4] border border-[#E6E0D2] flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-[#C99D44]" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#14261E]">
                Stay Connected
              </h3>
              <p className="text-xs text-[#5A655E]">
                Get exclusive offers and updates delivered straight to your inbox.
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitNewsletter(
                footerBarEmail,
                setFooterBarError,
                setFooterBarStatus,
                setSubmittingFooterBar,
                () => setFooterBarEmail('')
              );
            }}
            noValidate
            className="w-full md:w-auto space-y-1.5"
          >
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                value={footerBarEmail}
                onChange={(e) => {
                  setFooterBarEmail(e.target.value);
                  if (footerBarError) setFooterBarError(null);
                }}
                placeholder="Enter your email address"
                aria-label="Stay connected email address"
                className="sm:w-64 bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg px-3.5 py-2.5 text-sm text-[#14261E] placeholder:text-[#5A655E] focus:outline-none focus:border-[#133D2D]"
              />
              <button
                type="submit"
                disabled={submittingFooterBar}
                className="px-5 py-2.5 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {submittingFooterBar ? 'Saving...' : 'Subscribe'}
              </button>
            </div>
            {footerBarError && (
              <p className="text-xs text-red-700">{footerBarError}</p>
            )}
            {footerBarStatus && (
              <p className="text-xs text-[#133D2D] font-medium">
                {footerBarStatus}
              </p>
            )}
          </form>
        </div>
      </section>
    </>
  );
};
