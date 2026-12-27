import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  RotateCcw,
  Ruler,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { saveContactMessageToFirestore } from '../services/firebaseDb';
import { storeApi } from '../services/storeApi';
import { ContactFormData, ValidationErrors } from '../types/store';
import { validateContactForm } from '../utils/validation';
import { CustomerCareTopic } from './InfoAndSupportModals';

interface ContactPageProps {
  onOpenCare: (topic: CustomerCareTopic) => void;
  onOpenTrackOrder: () => void;
}

const CONTACT_FAQS = [
  {
    question: 'How long does worldwide delivery take?',
    answer:
      'Orders ship within 1–2 business days. Estimated tracked delivery is 4–7 business days to North America and Europe, and 3–6 business days across the Middle East and Southeast Asia.',
  },
  {
    question: 'Can I exchange a garment if the fit is not right?',
    answer:
      'Yes. Unworn items with original tags may be returned or exchanged within 30 days of delivery. Check our Size Guide for exact chest, shoulder, and length measurements in inches or centimeters.',
  },
  {
    question: 'How can I check the status of my order?',
    answer:
      'Use the Track Order option in Customer Care with your order number (for example, ICS-1042) to view the latest dispatch and delivery update.',
  },
  {
    question: 'Do you offer Cash on Delivery?',
    answer:
      'Cash on Delivery is available in eligible regions alongside standard card checkout. Available methods appear automatically during checkout.',
  },
];

export const ContactPage: React.FC<ContactPageProps> = ({
  onOpenCare,
  onOpenTrackOrder,
}) => {
  const { navigateTo, openSizeGuide, showToast, user } = useStore();
  const [form, setForm] = useState<ContactFormData>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<ValidationErrors<ContactFormData>>({});
  const [submitting, setSubmitting] = useState(false);
  const [ticketInfo, setTicketInfo] = useState<{
    ticketId: string;
    message: string;
  } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleFieldChange = (field: keyof ContactFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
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

    setErrors({});
    setSubmitting(true);
    try {
      const res = await storeApi.submitContact({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      if (user && user.emailVerified) {
        await saveContactMessageToFirestore(user, res.ticketId, form).catch(
          () => {}
        );
      }
      setTicketInfo({ ticketId: res.ticketId, message: res.message });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      showToast('Your message has been sent to our support team.', 'success');
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. Please try again.'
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
            Contact
          </span>
        </div>
      </div>

      {/* Editorial Header */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 pb-8">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C99D44]">
            Customer Care
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#14261E] leading-[1.18]">
            Contact &amp; Dedicated Support
          </h1>
          <p className="text-sm sm:text-base text-[#4A5650] leading-relaxed">
            Have a question about sizing, fabric weight, shipping timelines, or
            an existing order? Send us a note and our team will reply promptly.
          </p>
        </div>
      </section>

      {/* Main 2-Column Grid */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Contact Form */}
          <div className="lg:col-span-7 bg-white border border-[#E6E0D2] rounded-2xl p-6 sm:p-8">
            {ticketInfo ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#133D2D]/10 text-[#133D2D] mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-serif text-2xl font-bold text-[#14261E]">
                    Message Received
                  </h2>
                  <p className="text-sm text-[#4A5650] max-w-md mx-auto">
                    {ticketInfo.message}
                  </p>
                </div>
                <div className="inline-block bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg px-4 py-2 text-xs text-[#3D4B43]">
                  Reference Ticket:{' '}
                  <span className="font-semibold text-[#133D2D] tabular-nums">
                    {ticketInfo.ticketId}
                  </span>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setTicketInfo(null)}
                    className="px-6 py-2.5 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-xs font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="space-y-1">
                  <h2 className="font-serif text-xl font-bold text-[#14261E]">
                    Send Us a Message
                  </h2>
                  <p className="text-xs text-[#5A655E]">
                    Share your details below so our team can respond accurately.
                  </p>
                </div>

                {serverError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-start gap-2.5"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{serverError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-page-name"
                      className="block text-xs font-semibold text-[#14261E]"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-page-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder="Amina Siddiqui"
                      aria-invalid={Boolean(errors.name)}
                      className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#14261E] bg-[#FAF8F3]/40 focus:bg-white focus:outline-none transition-colors ${
                        errors.name
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-[#E6E0D2] focus:border-[#133D2D]'
                      }`}
                    />
                    {errors.name && (
                      <p className="text-xs text-red-700" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-page-email"
                      className="block text-xs font-semibold text-[#14261E]"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-page-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#14261E] bg-[#FAF8F3]/40 focus:bg-white focus:outline-none transition-colors ${
                        errors.email
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-[#E6E0D2] focus:border-[#133D2D]'
                      }`}
                    />
                    {errors.email && (
                      <p className="text-xs text-red-700" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-page-phone"
                      className="block text-xs font-semibold text-[#14261E]"
                    >
                      Phone Number <span className="font-normal text-[#5A655E]">(Optional)</span>
                    </label>
                    <input
                      id="contact-page-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      placeholder="+1 555 014 8820"
                      aria-invalid={Boolean(errors.phone)}
                      className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#14261E] bg-[#FAF8F3]/40 focus:bg-white focus:outline-none transition-colors ${
                        errors.phone
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-[#E6E0D2] focus:border-[#133D2D]'
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-700" role="alert">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-page-subject"
                      className="block text-xs font-semibold text-[#14261E]"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-page-subject"
                      type="text"
                      value={form.subject}
                      onChange={(e) => handleFieldChange('subject', e.target.value)}
                      placeholder="Sizing question or order inquiry"
                      aria-invalid={Boolean(errors.subject)}
                      className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#14261E] bg-[#FAF8F3]/40 focus:bg-white focus:outline-none transition-colors ${
                        errors.subject
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-[#E6E0D2] focus:border-[#133D2D]'
                      }`}
                    />
                    {errors.subject && (
                      <p className="text-xs text-red-700" role="alert">
                        {errors.subject}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-page-message"
                    className="block text-xs font-semibold text-[#14261E]"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-page-message"
                    rows={5}
                    value={form.message}
                    onChange={(e) => handleFieldChange('message', e.target.value)}
                    placeholder="Share any relevant order numbers, garment names, or sizing details..."
                    aria-invalid={Boolean(errors.message)}
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#14261E] bg-[#FAF8F3]/40 focus:bg-white focus:outline-none transition-colors resize-y ${
                      errors.message
                        ? 'border-red-500 focus:border-red-600'
                        : 'border-[#E6E0D2] focus:border-[#133D2D]'
                    }`}
                  />
                  {errors.message && (
                    <p className="text-xs text-red-700" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-7 py-3 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'Sending Message...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>

          {/* Right: Support Details & Self-Service */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#E6E0D2] rounded-2xl p-6 space-y-5">
              <h2 className="font-serif text-lg font-bold text-[#14261E]">
                Direct Support Details
              </h2>

              <ul className="space-y-4 text-sm text-[#4A5650]">
                <li className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#133D2D]/10 text-[#133D2D] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#14261E]">Email</p>
                    <a
                      href="mailto:care@islamicclothingstore.com"
                      className="text-sm text-[#133D2D] hover:underline"
                    >
                      care@islamicclothingstore.com
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#133D2D]/10 text-[#133D2D] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#14261E]">
                      Support Hours
                    </p>
                    <p className="text-xs text-[#5A655E] mt-0.5">
                      Monday &ndash; Saturday, 9:00 AM &ndash; 6:00 PM (UTC)
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#133D2D]/10 text-[#133D2D] flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#14261E]">
                      Average Response
                    </p>
                    <p className="text-xs text-[#5A655E] mt-0.5">
                      Within one business day for all inquiries
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#133D2D]/10 text-[#133D2D] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#14261E]">
                      Dispatch Studio
                    </p>
                    <p className="text-xs text-[#5A655E] mt-0.5">
                      Global fulfillment with tracked worldwide delivery
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="bg-[#F4F0E6]/80 border border-[#E6E0D2] rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-lg font-bold text-[#14261E]">
                Quick Self-Service
              </h2>
              <div className="divide-y divide-[#E6E0D2]">
                {[
                  {
                    label: 'Size Guide & Measurement Charts',
                    icon: Ruler,
                    action: () => openSizeGuide(),
                  },
                  {
                    label: 'Track an Existing Order',
                    icon: Package,
                    action: onOpenTrackOrder,
                  },
                  {
                    label: 'Shipping Policy',
                    icon: Truck,
                    action: () => onOpenCare('shipping'),
                  },
                  {
                    label: 'Return & Exchange Policy',
                    icon: RotateCcw,
                    action: () => onOpenCare('returns'),
                  },
                  {
                    label: 'Full FAQs',
                    icon: HelpCircle,
                    action: () => onOpenCare('faqs'),
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.action}
                      className="w-full py-3 flex items-center justify-between gap-3 text-left text-xs font-semibold text-[#14261E] hover:text-[#133D2D] transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-[#C99D44] shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#9AA59F] shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Expandable FAQ Accordion */}
      <section className="border-t border-[#E6E0D2] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 space-y-6">
          <div className="max-w-xl space-y-1.5">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C99D44]">
              Common Questions
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14261E]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-[#E6E0D2] border-y border-[#E6E0D2]">
            {CONTACT_FAQS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left text-sm font-semibold text-[#14261E] hover:text-[#133D2D] transition-colors cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#5A655E] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm text-[#4A5650] leading-relaxed max-w-3xl">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
