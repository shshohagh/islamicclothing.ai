import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { createOrderInFirestore } from '../services/firebaseDb';
import { storeApi } from '../services/storeApi';
import {
  CheckoutFormData,
  OrderReceipt,
  PaymentMethod,
  ValidationErrors,
} from '../types/store';
import {
  formatCardNumberInput,
  formatExpiryInput,
  validateCheckoutForm,
} from '../utils/validation';
import { StoreImage } from './BrandVisuals';

const INITIAL_FORM: CheckoutFormData = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  country: 'United States',
  paymentMethod: PaymentMethod.CARD,
  cardNumber: '',
  cardExpiry: '',
  cardCvv: '',
};

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartCount,
    subtotal,
    promoCode,
    discountPercent,
    discountAmount,
    shippingFee,
    total,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyPromoCode,
    removePromoCode,
    recordOrder,
    navigateTo,
    openProductPage,
    showToast,
    user,
    signInWithGoogle,
  } = useStore();

  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<ValidationErrors<CheckoutFormData>>({});
  const [promoInput, setPromoInput] = useState('');
  const [applyingPromo, setApplyingPromo] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.displayName || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  const updateField = <K extends keyof CheckoutFormData>(
    key: K,
    value: CheckoutFormData[K]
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

  const handlePromoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    setApplyingPromo(true);
    const ok = await applyPromoCode(promoInput);
    if (ok) setPromoInput('');
    setApplyingPromo(false);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (cart.length === 0) {
      setSubmitError('Your bag is empty. Add an item before placing an order.');
      return;
    }

    const validationErrors = validateCheckoutForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const created = await storeApi.createOrder({
        customer: {
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          postalCode: form.postalCode.trim(),
          country: form.country.trim(),
          paymentMethod: form.paymentMethod,
        },
        items: cart.map((entry) => ({
          productId: entry.product.id,
          size: entry.size,
          color: entry.color,
          quantity: entry.quantity,
        })),
        ...(promoCode ? { promoCode } : {}),
      });

      if (user && user.emailVerified) {
        await createOrderInFirestore(user, created).catch(() => {});
      }

      setReceipt(created);
      recordOrder(created);
      clearCart();
      setForm(INITIAL_FORM);
      showToast(`Order ${created.orderNumber} confirmed!`, 'success');
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not place order. Please review your details and try again.'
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
          <button
            type="button"
            onClick={() => navigateTo('shop')}
            className="hover:text-[#133D2D] transition-colors cursor-pointer"
          >
            Shop
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[#9AA59F]" aria-hidden="true" />
          <span className="text-[#14261E] font-medium" aria-current="page">
            Checkout
          </span>
        </div>
      </div>

      {/* Confirmation State */}
      {receipt ? (
        <section className="max-w-[760px] mx-auto px-4 sm:px-6 py-14 space-y-6">
          <div className="bg-white border border-[#E6E0D2] rounded-2xl p-6 sm:p-10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-[#EFEADF] pb-6">
              <div className="w-12 h-12 rounded-full bg-[#133D2D]/10 text-[#133D2D] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C99D44]">
                  Order Confirmed
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14261E]">
                  Thank you, {receipt.customerName}
                </h1>
                <p className="text-xs text-[#5A655E]">
                  Order <strong className="text-[#14261E]">#{receipt.orderNumber}</strong>{' '}
                  · {receipt.status}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#3D4B43]">
              <div className="bg-[#FAF8F3] border border-[#E6E0D2] rounded-xl p-4 space-y-1">
                <p className="font-semibold text-[#14261E]">Shipping Destination</p>
                <p>{receipt.shippingAddress}</p>
                <p className="text-[#5A655E]">{receipt.phone}</p>
              </div>
              <div className="bg-[#FAF8F3] border border-[#E6E0D2] rounded-xl p-4 space-y-1">
                <p className="font-semibold text-[#14261E]">Payment &amp; Contact</p>
                <p>
                  {receipt.paymentMethod === PaymentMethod.COD
                    ? 'Cash on Delivery (COD)'
                    : 'Credit / Debit Card'}
                </p>
                <p className="text-[#5A655E]">{receipt.email}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-serif text-lg font-bold text-[#14261E]">
                Order Receipt
              </h2>
              <ul className="divide-y divide-[#F0ECE1] text-sm">
                {receipt.items.map((item, idx) => (
                  <li
                    key={`${item.productId}-${idx}`}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-[#14261E]">{item.name}</p>
                      <p className="text-xs text-[#5A655E]">
                        Size {item.size} · {item.color} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold tabular-nums text-[#14261E]">
                      ${(item.unitPrice * item.quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 border-t border-[#E6E0D2] space-y-1.5 text-sm tabular-nums">
                <div className="flex justify-between text-[#5A655E]">
                  <span>Subtotal</span>
                  <span>${receipt.subtotal.toFixed(2)}</span>
                </div>
                {receipt.discount > 0 && (
                  <div className="flex justify-between text-[#133D2D] font-medium">
                    <span>Discount ({receipt.promoCode})</span>
                    <span>-${receipt.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5A655E]">
                  <span>Worldwide Shipping</span>
                  <span>
                    {receipt.shippingFee === 0
                      ? 'Free'
                      : `$${receipt.shippingFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-base text-[#14261E] pt-2 border-t border-[#F0ECE1]">
                  <span>Total</span>
                  <span>${receipt.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigateTo('shop')}
                className="px-6 py-3 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="px-6 py-3 rounded-lg border border-[#E6E0D2] text-[#14261E] text-sm font-semibold hover:bg-[#EFEADF] transition-colors cursor-pointer"
              >
                Return Home
              </button>
            </div>
          </div>
        </section>
      ) : cart.length === 0 ? (
        <section className="max-w-[600px] mx-auto px-4 sm:px-6 py-20 text-center">
          <div className="bg-white border border-[#E6E0D2] rounded-2xl p-10 space-y-4">
            <ShoppingBag className="w-10 h-10 text-[#C99D44] mx-auto" />
            <h1 className="font-serif text-2xl font-bold text-[#14261E]">
              Your bag is empty
            </h1>
            <p className="text-sm text-[#5A655E]">
              Explore our modest thobes, kurtas, panjabis, abayas, and hijabs to
              begin checkout.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('shop')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Browse Shop</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C99D44]">
                Secure Checkout
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#14261E]">
                Complete Your Order
              </h1>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('shop')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#133D2D] hover:underline self-start sm:self-auto cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Continue Shopping</span>
            </button>
          </div>

          {!user && (
            <div className="bg-white border border-[#E6E0D2] rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <p className="text-[#4A5650]">
                Want this order saved to your account for cross-device tracking?
              </p>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="font-semibold text-[#133D2D] hover:underline whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
              >
                Sign in with Google
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Shipping & Payment Form */}
            <form
              id="checkout-page-form"
              onSubmit={handlePlaceOrder}
              noValidate
              className="lg:col-span-7 space-y-6"
            >
              {submitError && (
                <div
                  role="alert"
                  className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 text-xs"
                >
                  {submitError}
                </div>
              )}

              {/* Contact & Shipping */}
              <div className="bg-white border border-[#E6E0D2] rounded-2xl p-6 space-y-4">
                <h2 className="font-serif text-xl font-bold text-[#14261E]">
                  1. Contact &amp; Shipping Details
                </h2>

                <div>
                  <label
                    htmlFor="co-fullname"
                    className="block text-xs font-semibold text-[#14261E] mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="co-fullname"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Ahmed Rahman"
                    className="w-full bg-[#FAF8F3]/60 border border-[#E6E0D2] rounded-lg px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#133D2D]"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-700 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="co-email"
                      className="block text-xs font-semibold text-[#14261E] mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="co-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-[#FAF8F3]/60 border border-[#E6E0D2] rounded-lg px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#133D2D]"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-700 mt-1">{errors.email}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="co-phone"
                      className="block text-xs font-semibold text-[#14261E] mb-1.5"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="+1 555 234 5678"
                      className="w-full bg-[#FAF8F3]/60 border border-[#E6E0D2] rounded-lg px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#133D2D]"
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-700 mt-1">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="co-address"
                    className="block text-xs font-semibold text-[#14261E] mb-1.5"
                  >
                    Street Address *
                  </label>
                  <input
                    id="co-address"
                    type="text"
                    value={form.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    placeholder="24 Crescent Gardens"
                    className="w-full bg-[#FAF8F3]/60 border border-[#E6E0D2] rounded-lg px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#133D2D]"
                  />
                  {errors.address && (
                    <p className="text-xs text-red-700 mt-1">{errors.address}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="co-city"
                      className="block text-xs font-semibold text-[#14261E] mb-1.5"
                    >
                      City *
                    </label>
                    <input
                      id="co-city"
                      type="text"
                      value={form.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      placeholder="London"
                      className="w-full bg-[#FAF8F3]/60 border border-[#E6E0D2] rounded-lg px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#133D2D]"
                    />
                    {errors.city && (
                      <p className="text-xs text-red-700 mt-1">{errors.city}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="co-postal"
                      className="block text-xs font-semibold text-[#14261E] mb-1.5"
                    >
                      Postal Code *
                    </label>
                    <input
                      id="co-postal"
                      type="text"
                      value={form.postalCode}
                      onChange={(e) => updateField('postalCode', e.target.value)}
                      placeholder="10001"
                      className="w-full bg-[#FAF8F3]/60 border border-[#E6E0D2] rounded-lg px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#133D2D]"
                    />
                    {errors.postalCode && (
                      <p className="text-xs text-red-700 mt-1">
                        {errors.postalCode}
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="co-country"
                      className="block text-xs font-semibold text-[#14261E] mb-1.5"
                    >
                      Country *
                    </label>
                    <input
                      id="co-country"
                      type="text"
                      value={form.country}
                      onChange={(e) => updateField('country', e.target.value)}
                      className="w-full bg-[#FAF8F3]/60 border border-[#E6E0D2] rounded-lg px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#133D2D]"
                    />
                    {errors.country && (
                      <p className="text-xs text-red-700 mt-1">{errors.country}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white border border-[#E6E0D2] rounded-2xl p-6 space-y-4">
                <h2 className="font-serif text-xl font-bold text-[#14261E]">
                  2. Payment Method
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      updateField('paymentMethod', PaymentMethod.CARD)
                    }
                    className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                      form.paymentMethod === PaymentMethod.CARD
                        ? 'bg-[#133D2D] text-white border-[#133D2D]'
                        : 'bg-[#FAF8F3] text-[#14261E] border-[#E6E0D2] hover:border-[#133D2D]/50'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Credit / Debit Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateField('paymentMethod', PaymentMethod.COD)
                    }
                    className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                      form.paymentMethod === PaymentMethod.COD
                        ? 'bg-[#133D2D] text-white border-[#133D2D]'
                        : 'bg-[#FAF8F3] text-[#14261E] border-[#E6E0D2] hover:border-[#133D2D]/50'
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                    <span>Cash on Delivery</span>
                  </button>
                </div>

                {form.paymentMethod === PaymentMethod.CARD ? (
                  <div className="space-y-4 pt-1">
                    <div>
                      <label
                        htmlFor="co-card"
                        className="block text-xs font-semibold text-[#14261E] mb-1.5"
                      >
                        Card Number *
                      </label>
                      <input
                        id="co-card"
                        type="text"
                        inputMode="numeric"
                        value={form.cardNumber}
                        onChange={(e) =>
                          updateField(
                            'cardNumber',
                            formatCardNumberInput(e.target.value)
                          )
                        }
                        placeholder="4532 0123 4567 8901"
                        className="w-full bg-[#FAF8F3]/60 border border-[#E6E0D2] rounded-lg px-3.5 py-2.5 text-sm tabular-nums focus:bg-white focus:outline-none focus:border-[#133D2D]"
                      />
                      {errors.cardNumber && (
                        <p className="text-xs text-red-700 mt-1">
                          {errors.cardNumber}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="co-expiry"
                          className="block text-xs font-semibold text-[#14261E] mb-1.5"
                        >
                          Expiry (MM/YY) *
                        </label>
                        <input
                          id="co-expiry"
                          type="text"
                          inputMode="numeric"
                          value={form.cardExpiry}
                          onChange={(e) =>
                            updateField(
                              'cardExpiry',
                              formatExpiryInput(e.target.value)
                            )
                          }
                          placeholder="08/29"
                          className="w-full bg-[#FAF8F3]/60 border border-[#E6E0D2] rounded-lg px-3.5 py-2.5 text-sm tabular-nums focus:bg-white focus:outline-none focus:border-[#133D2D]"
                        />
                        {errors.cardExpiry && (
                          <p className="text-xs text-red-700 mt-1">
                            {errors.cardExpiry}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="co-cvv"
                          className="block text-xs font-semibold text-[#14261E] mb-1.5"
                        >
                          CVV *
                        </label>
                        <input
                          id="co-cvv"
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          value={form.cardCvv}
                          onChange={(e) =>
                            updateField(
                              'cardCvv',
                              e.target.value.replace(/\D/g, '').slice(0, 4)
                            )
                          }
                          placeholder="123"
                          className="w-full bg-[#FAF8F3]/60 border border-[#E6E0D2] rounded-lg px-3.5 py-2.5 text-sm tabular-nums focus:bg-white focus:outline-none focus:border-[#133D2D]"
                        />
                        {errors.cardCvv && (
                          <p className="text-xs text-red-700 mt-1">
                            {errors.cardCvv}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#4A5650] bg-[#FAF8F3] border border-[#E6E0D2] rounded-xl p-4">
                    Pay in cash upon delivery. Total due on arrival:{' '}
                    <strong className="text-[#14261E] tabular-nums">
                      ${total.toFixed(2)}
                    </strong>
                    .
                  </p>
                )}

                <div className="pt-2 flex items-center gap-2 text-[11px] text-[#5A655E]">
                  <Lock className="w-3.5 h-3.5 text-[#133D2D] shrink-0" />
                  <span>
                    Card details are validated locally and never stored in plain
                    text.
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Confirming Your Order...'
                  : `Place Order · $${total.toFixed(2)}`}
              </button>
            </form>

            {/* Right: Sticky Order Summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
              <div className="bg-white border border-[#E6E0D2] rounded-2xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-[#EFEADF] pb-3">
                  <h2 className="font-serif text-xl font-bold text-[#14261E]">
                    Order Summary
                  </h2>
                  <span className="text-xs font-medium text-[#5A655E] tabular-nums">
                    {cartCount} {cartCount === 1 ? 'item' : 'items'}
                  </span>
                </div>

                <ul className="divide-y divide-[#F0ECE1] max-h-[360px] overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <li
                      key={`${item.product.id}-${item.size}-${item.color}`}
                      className="py-3.5 flex gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => openProductPage(item.product)}
                        className="w-16 h-20 rounded-lg overflow-hidden bg-[#F3EFE4] shrink-0 cursor-pointer"
                        aria-label={`View ${item.product.name}`}
                      >
                        <StoreImage
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-full h-full object-cover object-top"
                        />
                      </button>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => openProductPage(item.product)}
                              className="text-left font-serif text-sm font-bold text-[#14261E] hover:text-[#133D2D] truncate block max-w-full cursor-pointer"
                            >
                              {item.product.name}
                            </button>
                            <p className="text-[11px] text-[#5A655E]">
                              Size {item.size} · {item.color}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(
                                item.product.id,
                                item.size,
                                item.color
                              )
                            }
                            aria-label={`Remove ${item.product.name}`}
                            className="p-1 text-[#5A655E] hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-1.5">
                          <div className="inline-flex items-center border border-[#E6E0D2] rounded-md bg-[#FAF8F3]">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  item.size,
                                  item.color,
                                  item.quantity - 1
                                )
                              }
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center text-[#14261E] hover:bg-[#EFEADF] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  item.size,
                                  item.color,
                                  item.quantity + 1
                                )
                              }
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center text-[#14261E] hover:bg-[#EFEADF] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-bold text-[#14261E] tabular-nums">
                            ${(item.product.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Promo Code */}
                <form
                  onSubmit={handlePromoSubmit}
                  className="pt-3 border-t border-[#EFEADF] space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#14261E] inline-flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-[#C99D44]" />
                      Promo Code
                    </span>
                    {promoCode ? (
                      <button
                        type="button"
                        onClick={removePromoCode}
                        className="text-red-700 hover:underline cursor-pointer"
                      >
                        Remove {promoCode} ({discountPercent}% off)
                      </button>
                    ) : (
                      <span className="text-[#5A655E]">Try FIRST20</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Enter promo code"
                      className="flex-1 bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg px-3 py-2 text-xs uppercase focus:outline-none focus:border-[#133D2D]"
                    />
                    <button
                      type="submit"
                      disabled={applyingPromo || !promoInput.trim()}
                      className="px-4 py-2 rounded-lg bg-[#133D2D] text-white text-xs font-semibold hover:bg-[#194E3A] disabled:opacity-50 cursor-pointer"
                    >
                      {applyingPromo ? 'Checking...' : 'Apply'}
                    </button>
                  </div>
                </form>

                {/* Totals */}
                <div className="pt-3 border-t border-[#E6E0D2] space-y-2 text-sm tabular-nums">
                  <div className="flex justify-between text-[#5A655E]">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#133D2D] font-medium">
                      <span>Discount ({promoCode})</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5A655E]">
                    <span>Worldwide Shipping</span>
                    <span>
                      {shippingFee === 0 ? 'Free' : `$${shippingFee.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-lg text-[#14261E] pt-3 border-t border-[#EFEADF]">
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-[#5A655E] pt-1">
                  <ShieldCheck className="w-4 h-4 text-[#C99D44] shrink-0" />
                  <span>
                    30-day easy exchanges &amp; complimentary tracked shipping over
                    $50.
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </section>
      )}
    </div>
  );
};
