import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, PackageSearch, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getOrderFromFirestore } from '../services/firebaseDb';
import { storeApi } from '../services/storeApi';
import {
  BlogPost,
  ContactFormData,
  OrderReceipt,
  ValidationErrors,
} from '../types/store';
import {
  validateContactForm,
  validateOrderNumber,
} from '../utils/validation';
import { BlogVisualCard } from './BrandVisuals';

export type CustomerCareTopic =
  | 'faqs'
  | 'shipping'
  | 'returns'
  | 'privacy'
  | 'terms';

const CARE_COPY: Record<
  CustomerCareTopic,
  { title: string; subtitle: string; items: { q: string; a: string }[] }
> = {
  faqs: {
    title: 'Frequently Asked Questions',
    subtitle: 'Sizing, fabrics, and everyday care.',
    items: [
      {
        q: 'How do I select the right Thobe or Abaya length?',
        a: 'Men’s thobes follow standard chest sizing (S–XXL) with proportional length, while Women’s abayas use traditional 52–60 inch full-length sizing. Feel free to reach out via Support for tailored measurements.',
      },
      {
        q: 'Are your fabrics suitable for warm climates?',
        a: 'Yes. We prioritize breathable natural combed cotton, Belgian flax linen blends, and lightweight Korean Nida crepe designed for comfort in warm and humid weather.',
      },
      {
        q: 'Can I use a first-order welcome discount?',
        a: 'Yes—enter code FIRST20 in your shopping bag for 20% off your first order.',
      },
    ],
  },
  shipping: {
    title: 'Worldwide Shipping Policy',
    subtitle: 'Tracked express dispatch from our studio.',
    items: [
      {
        q: 'Free Worldwide Shipping Threshold',
        a: 'Orders of $50.00 or more qualify automatically for complimentary tracked worldwide delivery. Orders under $50 carry a flat $7.99 shipping fee.',
      },
      {
        q: 'Estimated Delivery Times',
        a: 'Orders are prepared within 24 business hours. Delivery typically arrives in 3–5 business days across North America, UK, Europe, and the Gulf, and 5–8 business days worldwide.',
      },
    ],
  },
  returns: {
    title: '30-Day Easy Returns & Exchanges',
    subtitle: 'Hassle-free sizing exchanges and refunds.',
    items: [
      {
        q: '30-Day Return Window',
        a: 'Unworn garments with original tags may be returned or exchanged within 30 days of delivery.',
      },
      {
        q: 'Instant Size Exchanges',
        a: 'Need a different size? Submit your order number via Support and we will dispatch your replacement immediately upon carrier scan.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Respecting your personal data and security.',
    items: [
      {
        q: 'Data Collection & Usage',
        a: 'We collect only the contact and shipping details needed to fulfill orders, provide tracking notifications, and honor newsletter preferences.',
      },
      {
        q: 'Payment Security',
        a: 'Payment card details are validated safely and never stored in plain text on our servers.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Clear terms for every order.',
    items: [
      {
        q: 'Pricing & Availability',
        a: 'All prices are listed in USD with transparent discounts and shipping shown before checkout confirmation.',
      },
      {
        q: 'Customer Guarantee',
        a: 'Every garment undergoes stitch and fabric inspection prior to dispatch.',
      },
    ],
  },
};

export const BlogArticleModal: React.FC<{
  post: BlogPost | null;
  onClose: () => void;
}> = ({ post, onClose }) => {
  const { navigateTo } = useStore();
  if (!post) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={post.title}
    >
      <div className="absolute inset-0" onClick={onClose} />
      <article className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAF8F3] rounded-2xl border border-[#E6E0D2] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 z-20 w-9 h-9 rounded-full bg-white/90 border border-[#E6E0D2] flex items-center justify-center text-[#14261E] hover:bg-white cursor-pointer"
          aria-label="Close article"
        >
          <X className="w-4 h-4" />
        </button>

        <BlogVisualCard type={post.visualType} />

        <div className="p-6 sm:p-8 space-y-5">
          <div className="space-y-2">
            <p className="text-xs text-[#5A655E] flex items-center gap-1.5">
              <span>{post.category}</span>
              <span aria-hidden="true">·</span>
              <span>{post.publishedAt}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readTime}</span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14261E]">
              {post.title}
            </h2>
          </div>

          <div className="space-y-4 text-sm sm:text-base text-[#2D3B34] leading-relaxed">
            {post.paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="pt-4 border-t border-[#E6E0D2] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigateTo('shop', { category: post.relatedCategory });
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#133D2D] text-white text-xs font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
            >
              <span>Shop {post.relatedCategory}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#E6E0D2] text-xs font-medium text-[#14261E] hover:bg-white cursor-pointer"
            >
              Close Article
            </button>
          </div>
        </div>
      </article>
    </div>
  );
};

export const CarePolicyModal: React.FC<{
  topic: CustomerCareTopic | null;
  onClose: () => void;
}> = ({ topic, onClose }) => {
  if (!topic) return null;
  const content = CARE_COPY[topic];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
    >
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl max-h-[88vh] overflow-y-auto bg-[#FAF8F3] rounded-2xl border border-[#E6E0D2] shadow-2xl p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#14261E]">
              {content.title}
            </h2>
            <p className="text-xs text-[#5A655E] mt-1">{content.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A655E] hover:bg-white cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          {content.items.map((item) => (
            <div
              key={item.q}
              className="bg-white rounded-xl border border-[#E6E0D2] p-4 space-y-1.5"
            >
              <h3 className="font-serif text-base font-bold text-[#14261E]">
                {item.q}
              </h3>
              <p className="text-sm text-[#3D4B43] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const TrackOrderModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const { recentOrders, user } = useStore();
  const [orderInput, setOrderInput] = useState('ICS-1042');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OrderReceipt | null>(null);

  if (!open) return null;

  const handleLookup = async (codeToLookup: string) => {
    setError(null);
    const validationErr = validateOrderNumber(codeToLookup);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setLoading(true);
    try {
      let order: OrderReceipt | null = null;
      if (user) {
        order = await getOrderFromFirestore(codeToLookup).catch(() => null);
      }
      if (!order) {
        order = await storeApi.trackOrder(codeToLookup);
      }
      setResult(order);
    } catch (err) {
      setResult(null);
      setError(
        err instanceof Error ? err.message : 'Unable to locate order right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Track Your Order"
    >
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg max-h-[88vh] overflow-y-auto bg-[#FAF8F3] rounded-2xl border border-[#E6E0D2] shadow-2xl p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <PackageSearch className="w-6 h-6 text-[#133D2D]" />
            <div>
              <h2 className="font-display text-2xl font-bold text-[#14261E]">
                Track Your Order
              </h2>
              <p className="text-xs text-[#5A655E]">
                Enter your order ID (e.g. ICS-1042).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A655E] hover:bg-white cursor-pointer"
            aria-label="Close order tracker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLookup(orderInput);
          }}
          noValidate
          className="space-y-2"
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={orderInput}
              onChange={(e) => {
                setOrderInput(e.target.value.toUpperCase());
                if (error) setError(null);
              }}
              placeholder="ICS-1042"
              className="flex-1 bg-white border border-[#E6E0D2] rounded-lg px-3.5 py-2.5 text-sm uppercase tabular-nums focus:outline-none focus:border-[#133D2D]"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-lg bg-[#133D2D] text-white text-xs font-semibold hover:bg-[#194E3A] disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Checking...' : 'Track'}
            </button>
          </div>
          {error && <p className="text-xs text-red-700">{error}</p>}
        </form>

        {recentOrders.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#5A655E]">
              Your Recent Orders
            </p>
            <div className="flex flex-wrap gap-2">
              {recentOrders.map((o) => (
                <button
                  key={o.orderNumber}
                  type="button"
                  onClick={() => {
                    setOrderInput(o.orderNumber);
                    handleLookup(o.orderNumber);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white border border-[#E6E0D2] text-xs font-semibold text-[#133D2D] hover:border-[#133D2D] cursor-pointer"
                >
                  {o.orderNumber}
                </button>
              ))}
            </div>
          </div>
        )}

        {result && (
          <div className="bg-white rounded-xl border border-[#E6E0D2] p-4 space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-[#F0ECE1] pb-2.5">
              <div>
                <p className="font-serif font-bold text-[#14261E]">
                  Order #{result.orderNumber}
                </p>
                <p className="text-xs text-[#133D2D] font-medium">
                  {result.status}
                </p>
              </div>
              <span className="font-bold tabular-nums text-[#14261E]">
                ${result.total.toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-[#5A655E]">
              Delivering to: {result.shippingAddress}
            </p>
            <ul className="space-y-1 text-xs text-[#14261E]">
              {result.items.map((item, idx) => (
                <li key={idx} className="flex justify-between">
                  <span>
                    {item.name} ({item.size}) × {item.quantity}
                  </span>
                  <span className="tabular-nums font-medium">
                    ${(item.unitPrice * item.quantity).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export const ContactModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const { showToast } = useStore();
  const [form, setForm] = useState<ContactFormData>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<ValidationErrors<ContactFormData>>({});
  const [submitting, setSubmitting] = useState(false);
  const [ticketConfirmation, setTicketConfirmation] = useState<string | null>(
    null
  );
  const [serverError, setServerError] = useState<string | null>(null);

  if (!open) return null;

  const updateField = <K extends keyof ContactFormData>(
    key: K,
    value: ContactFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const validationErrors = validateContactForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await storeApi.submitContact(form);
      setTicketConfirmation(res.message);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      showToast(`Support ticket ${res.ticketId} created.`, 'success');
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Unable to send message.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Contact Customer Care"
    >
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FAF8F3] rounded-2xl border border-[#E6E0D2] shadow-2xl p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#14261E]">
              Contact &amp; Dedicated Support
            </h2>
            <p className="text-xs text-[#5A655E] mt-1">
              Questions about sizing, bulk Eid orders, or shipping? Write to us.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A655E] hover:bg-white cursor-pointer"
            aria-label="Close contact dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {ticketConfirmation ? (
          <div className="bg-white rounded-xl border border-[#E6E0D2] p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#133D2D] font-semibold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              <span>Message Received</span>
            </div>
            <p className="text-sm text-[#3D4B43]">{ticketConfirmation}</p>
            <button
              type="button"
              onClick={() => {
                setTicketConfirmation(null);
                onClose();
              }}
              className="px-4 py-2 rounded-lg bg-[#133D2D] text-white text-xs font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            {serverError && (
              <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-xs">
                {serverError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#14261E] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Your name"
                className="w-full bg-white border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#133D2D]"
              />
              {errors.name && (
                <p className="text-xs text-red-700 mt-1">{errors.name}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#14261E] mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-white border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#133D2D]"
                />
                {errors.email && (
                  <p className="text-xs text-red-700 mt-1">{errors.email}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14261E] mb-1">
                  Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+1 555 234 5678"
                  className="w-full bg-white border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#133D2D]"
                />
                {errors.phone && (
                  <p className="text-xs text-red-700 mt-1">{errors.phone}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14261E] mb-1">
                Subject *
              </label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => updateField('subject', e.target.value)}
                placeholder="Sizing question or order inquiry"
                className="w-full bg-white border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#133D2D]"
              />
              {errors.subject && (
                <p className="text-xs text-red-700 mt-1">{errors.subject}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14261E] mb-1">
                Message *
              </label>
              <textarea
                rows={4}
                value={form.message}
                onChange={(e) => updateField('message', e.target.value)}
                placeholder="Tell us how our team can help..."
                className="w-full bg-white border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#133D2D]"
              />
              {errors.message && (
                <p className="text-xs text-red-700 mt-1">{errors.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-[#133D2D] text-white text-sm font-semibold hover:bg-[#194E3A] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
