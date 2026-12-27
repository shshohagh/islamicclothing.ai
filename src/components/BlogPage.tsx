import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Mail,
  Search,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BLOG_POSTS } from '../data/catalog';
import { saveNewsletterToFirestore } from '../services/firebaseDb';
import { storeApi } from '../services/storeApi';
import { BlogPost } from '../types/store';
import { isValidEmail } from '../utils/validation';
import { BlogVisualCard } from './BrandVisuals';

interface BlogPageProps {
  onSelectBlogPost: (post: BlogPost) => void;
}

export const BlogPage: React.FC<BlogPageProps> = ({ onSelectBlogPost }) => {
  const { navigateTo, showToast, user } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [subscribedMessage, setSubscribedMessage] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(BLOG_POSTS.map((p) => p.category)))],
    []
  );

  const filteredPosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return BLOG_POSTS.filter((post) => {
      const matchesCategory =
        selectedCategory === 'All' || post.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        post.title.toLowerCase().includes(normalizedQuery) ||
        post.excerpt.toLowerCase().includes(normalizedQuery) ||
        post.category.toLowerCase().includes(normalizedQuery) ||
        post.paragraphs.some((para) =>
          para.toLowerCase().includes(normalizedQuery)
        )
      );
    });
  }, [selectedCategory, query]);

  const featuredPost = filteredPosts[0] ?? null;
  const remainingPosts = filteredPosts.slice(1);

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setQuery('');
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError(null);
    setSubscribedMessage(null);

    if (!isValidEmail(email)) {
      setEmailError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await storeApi.subscribeNewsletter(email.trim());
      if (user && user.emailVerified) {
        await saveNewsletterToFirestore(user.uid, email.trim()).catch(() => {});
      }
      setSubscribedMessage(res.message);
      setEmail('');
      showToast('Subscribed to the Journal newsletter.', 'success');
    } catch (err) {
      setEmailError(
        err instanceof Error
          ? err.message
          : 'Could not complete signup right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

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
            Blog
          </span>
        </div>
      </div>

      {/* Editorial Header */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 pb-8 space-y-6">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C99D44]">
            The Journal
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#14261E] leading-[1.18]">
            Journal &amp; Insights
          </h1>
          <p className="text-sm sm:text-base text-[#4A5650] leading-relaxed">
            Reflections on modest dressing, natural fabric guides, and mindful
            everyday wardrobes tailored for comfort across every season.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-y border-[#E6E0D2] py-4">
          <div
            role="tablist"
            aria-label="Filter journal articles by category"
            className="flex flex-wrap items-center gap-2"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#133D2D] text-[#FAF8F3]'
                      : 'bg-white border border-[#E6E0D2] text-[#3D4B43] hover:border-[#133D2D] hover:text-[#133D2D]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 text-[#5A655E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles, fabrics, guides..."
              aria-label="Search blog articles"
              className="w-full bg-white border border-[#E6E0D2] rounded-lg pl-9 pr-8 py-2 text-xs text-[#14261E] placeholder:text-[#5A655E]/75 focus:outline-none focus:border-[#133D2D] transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear article search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5A655E] hover:text-[#14261E] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Articles Section */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-16 space-y-10">
        {!featuredPost ? (
          <div className="bg-white border border-[#E6E0D2] rounded-2xl p-10 text-center space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#14261E]">
              No matching articles found
            </h2>
            <p className="text-sm text-[#5A655E] max-w-md mx-auto">
              Try clearing your search term or selecting a different category to
              view all journal entries.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-5 py-2.5 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-xs font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Featured Lead Article */}
            <article className="bg-white border border-[#E6E0D2] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6 min-h-[240px] lg:min-h-[340px]">
                <BlogVisualCard type={featuredPost.visualType} />
              </div>
              <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center space-y-4">
                <p className="text-xs font-medium text-[#5A655E]">
                  <span className="text-[#C99D44] font-semibold">
                    {featuredPost.category}
                  </span>
                  <span className="mx-2 text-[#C8C0B0]" aria-hidden="true">
                    &middot;
                  </span>
                  <span>{featuredPost.publishedAt}</span>
                  <span className="mx-2 text-[#C8C0B0]" aria-hidden="true">
                    &middot;
                  </span>
                  <span>{featuredPost.readTime}</span>
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14261E] leading-snug">
                  {featuredPost.title}
                </h2>
                <p className="text-sm text-[#4A5650] leading-relaxed">
                  {featuredPost.excerpt}
                </p>
                <p className="text-xs sm:text-sm text-[#5A655E] leading-relaxed">
                  {featuredPost.paragraphs[0]}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectBlogPost(featuredPost)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-xs font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
                  >
                    <span>Read Full Article</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigateTo('shop', {
                        category: featuredPost.relatedCategory,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E6E0D2] text-[#14261E] text-xs font-semibold hover:border-[#133D2D] transition-colors cursor-pointer"
                  >
                    <span>Shop {featuredPost.relatedCategory}</span>
                  </button>
                </div>
              </div>
            </article>

            {/* Remaining Articles Grid */}
            {remainingPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {remainingPosts.map((post) => (
                  <article
                    key={post.id}
                    className="bg-white border border-[#E6E0D2] rounded-2xl overflow-hidden flex flex-col hover:border-[#133D2D]/50 transition-colors"
                  >
                    <div className="h-52 w-full">
                      <BlogVisualCard type={post.visualType} />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2.5">
                        <p className="text-xs font-medium text-[#5A655E]">
                          <span className="text-[#C99D44] font-semibold">
                            {post.category}
                          </span>
                          <span className="mx-2 text-[#C8C0B0]" aria-hidden="true">
                            &middot;
                          </span>
                          <span>{post.publishedAt}</span>
                          <span className="mx-2 text-[#C8C0B0]" aria-hidden="true">
                            &middot;
                          </span>
                          <span>{post.readTime}</span>
                        </p>
                        <h3 className="font-serif text-xl font-bold text-[#14261E] leading-snug">
                          {post.title}
                        </h3>
                        <p className="text-sm text-[#4A5650] leading-relaxed">
                          {post.excerpt}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-[#EFEADF] flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectBlogPost(post)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#133D2D] hover:text-[#194E3A] cursor-pointer"
                        >
                          <span>Read Article</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            navigateTo('shop', {
                              category: post.relatedCategory,
                            })
                          }
                          className="text-xs text-[#5A655E] hover:text-[#133D2D] transition-colors cursor-pointer"
                        >
                          Shop {post.relatedCategory}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* Newsletter Signup Band */}
      <section className="border-t border-[#E6E0D2] bg-[#113B2B] text-[#FAF8F3]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-lg">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E2BA64]">
              Stay Informed
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              Receive New Guides &amp; Seasonal Releases
            </h2>
            <p className="text-sm text-[#D6E0DA] leading-relaxed">
              Join our community newsletter for fabric notes, new modest attire
              arrivals, and subscriber-only offers.
            </p>
          </div>

          <div className="w-full lg:max-w-md space-y-2">
            {subscribedMessage ? (
              <div className="bg-[#184735] border border-[#2A624B] rounded-xl px-4 py-3.5 flex items-center gap-2.5 text-sm text-[#FAF8F3]">
                <CheckCircle2 className="w-4 h-4 text-[#E2BA64] shrink-0" />
                <span>{subscribedMessage}</span>
              </div>
            ) : (
              <form
                onSubmit={handleNewsletterSubmit}
                noValidate
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <div className="relative flex-1">
                  <Mail
                    className="w-4 h-4 text-[#5A655E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    placeholder="Enter your email address"
                    aria-label="Email address for journal newsletter"
                    aria-invalid={Boolean(emailError)}
                    className="w-full bg-[#FAF8F3] text-[#14261E] placeholder:text-[#5A655E] rounded-lg pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E2BA64]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-lg bg-[#E2BA64] text-[#14261E] text-sm font-semibold hover:bg-[#ECCB7D] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {submitting ? 'Subscribing...' : 'Subscribe'}
                </button>
              </form>
            )}
            {emailError && (
              <p className="text-xs text-[#FCD34D]" role="alert">
                {emailError}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
