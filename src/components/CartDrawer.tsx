import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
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

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    subtotal,
    promoCode,
    discountPercent,
    discountAmount,
    shippingFee,
    total,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyPromoCode,
    removePromoCode,
    recordOrder,
    showToast,
    user,
    navigateTo,
  } = useStore();

  const [step, setStep] = useState<'bag' | 'checkout' | 'receipt'>('bag');
  const [promoInput, setPromoInput] = useState('');
  const [applyingPromo, setApplyingPromo] = useState(false);
  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<ValidationErrors<CheckoutFormData>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  if (!isCartOpen) return null;

  const handleClose = () => {
    setIsCartOpen(false);
    if (step === 'receipt') {
      setStep('bag');
      setReceipt(null);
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

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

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
        await createOrderInFirestore(user, created).catch(() => {
          // Order still recorded locally and via API response
        });
      }
      setReceipt(created);
      recordOrder(created);
      clearCart();
      setForm(INITIAL_FORM);
      setStep('receipt');
      showToast(`Order ${created.orderNumber} confirmed!`, 'success');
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
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div className="absolute inset-0" onClick={handleClose} />

      <aside className="relative z-10 w-full max-w-md bg-[#FAF8F3] h-full flex flex-col border-l border-[#E6E0D2] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-white border-b border-[#E6E0D2] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#133D2D]" />
            <h2 className="font-serif text-xl font-bold text-[#14261E]">
              {step === 'bag' && `Your Bag (${cartCount})`}
              {step === 'checkout' && 'Secure Checkout'}
              {step === 'receipt' && 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A655E] hover:bg-[#F3EFE4] hover:text-[#14261E] transition-colors cursor-pointer"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {step === 'receipt' && receipt && (
            <div className="space-y-5">
              <div className="bg-white rounded-xl border border-[#E6E0D2] p-5 space-y-3">
                <div className="flex items-center gap-2.5 text-[#133D2D]">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <div>
                    <p className="font-serif text-lg font-bold text-[#14261E]">
                      Order #{receipt.orderNumber} Confirmed
                    </p>
                    <p className="text-xs text-[#5A655E]">{receipt.status}</p>
                  </div>
                </div>
                <div className="pt-3 border-t border-[#F0ECE1] text-xs text-[#3D4B43] space-y-1">
                  <p>
                    <span className="font-semibold text-[#14261E]">
                      Recipient:
                    </span>{' '}
                    {receipt.customerName}
                  </p>
                  <p>
                    <span className="font-semibold text-[#14261E]">
                      Shipping:
                    </span>{' '}
                    {receipt.shippingAddress}
                  </p>
                  <p>
                    <span className="font-semibold text-[#14261E]">
                      Payment:
                    </span>{' '}
                    {receipt.paymentMethod === PaymentMethod.COD
                      ? 'Cash on Delivery (COD)'
                      : 'Credit / Debit Card'}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#E6E0D2] p-5 space-y-3">
                <h3 className="font-serif text-base font-bold text-[#14261E]">
                  Receipt Summary
                </h3>
                <ul className="divide-y divide-[#F0ECE1] text-sm">
                  {receipt.items.map((item, idx) => (
                    <li
                      key={`${item.productId}-${idx}`}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-medium text-[#14261E]">
                          {item.name}
                        </p>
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
                    <div className="flex justify-between text-[#133D2D]">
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
                    <span>Total Paid</span>
                    <span>${receipt.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 'bag' && cart.length === 0 && (
            <div className="bg-white rounded-xl border border-[#E6E0D2] p-8 text-center space-y-3 my-8">
              <ShoppingBag className="w-10 h-10 text-[#C99D44] mx-auto" />
              <p className="font-serif text-lg font-bold text-[#14261E]">
                Your bag is empty
              </p>
              <p className="text-sm text-[#5A655E]">
                Explore our modest thobes, kurtas, panjabis, abayas, and hijabs.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex items-center px-5 py-2.5 rounded-lg bg-[#133D2D] text-white text-xs font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          )}

          {step === 'bag' && cart.length > 0 && (
            <>
              {/* Free shipping progress */}
              <div className="bg-white rounded-xl border border-[#E6E0D2] p-3.5 flex items-center gap-3 text-xs text-[#14261E]">
                <Truck className="w-4 h-4 text-[#133D2D] shrink-0" />
                {shippingFee === 0 ? (
                  <span>
                    You have unlocked{' '}
                    <strong className="font-semibold">
                      Free Worldwide Shipping
                    </strong>
                    .
                  </span>
                ) : (
                  <span>
                    Add{' '}
                    <strong className="font-semibold tabular-nums">
                      ${Math.max(0, 50 - (subtotal - discountAmount)).toFixed(2)}
                    </strong>{' '}
                    more for Free Worldwide Shipping.
                  </span>
                )}
              </div>

              <ul className="space-y-3">
                {cart.map((item) => (
                  <li
                    key={`${item.product.id}-${item.size}-${item.color}`}
                    className="bg-white rounded-xl border border-[#E6E0D2] p-3.5 flex gap-3.5"
                  >
                    <div className="w-20 h-24 rounded-lg overflow-hidden bg-[#F3EFE4] shrink-0">
                      <StoreImage
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-serif text-sm font-bold text-[#14261E] truncate">
                            {item.product.name}
                          </h3>
                          <p className="text-xs text-[#5A655E]">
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
                          className="p-1 text-[#5A655E] hover:text-red-700 transition-colors cursor-pointer"
                          aria-label={`Remove ${item.product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2">
                        <div className="inline-flex items-center border border-[#E6E0D2] rounded-lg bg-[#FAF8F3]">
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
                            className="w-8 h-8 flex items-center justify-center text-[#14261E] hover:bg-[#EFEADF] rounded-l-lg cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums">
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
                            className="w-8 h-8 flex items-center justify-center text-[#14261E] hover:bg-[#EFEADF] rounded-r-lg cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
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

              {/* Promo Code Box */}
              <form
                onSubmit={handlePromoSubmit}
                className="bg-white rounded-xl border border-[#E6E0D2] p-3.5 space-y-2"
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
                    placeholder="Enter code (e.g. FIRST20)"
                    className="flex-1 bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg px-3 py-2 text-xs text-[#14261E] uppercase focus:outline-none focus:border-[#133D2D]"
                  />
                  <button
                    type="submit"
                    disabled={applyingPromo || !promoInput.trim()}
                    className="px-4 py-2 rounded-lg bg-[#133D2D] text-white text-xs font-semibold hover:bg-[#194E3A] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {applyingPromo ? 'Checking...' : 'Apply'}
                  </button>
                </div>
              </form>
            </>
          )}

          {step === 'checkout' && (
            <form
              id="checkout-form"
              onSubmit={handleCheckoutSubmit}
              noValidate
              className="space-y-4"
            >
              {submitError && (
                <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-xs">
                  {submitError}
                </div>
              )}

              <div className="bg-white rounded-xl border border-[#E6E0D2] p-4 space-y-3">
                <h3 className="font-serif text-base font-bold text-[#14261E]">
                  Contact &amp; Shipping
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-[#14261E] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Ahmed Rahman"
                    className="w-full bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#133D2D]"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-700 mt-1">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#14261E] mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#133D2D]"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-700 mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14261E] mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="+1 555 234 5678"
                      className="w-full bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#133D2D]"
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-700 mt-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14261E] mb-1">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    placeholder="24 Crescent Gardens"
                    className="w-full bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#133D2D]"
                  />
                  {errors.address && (
                    <p className="text-xs text-red-700 mt-1">
                      {errors.address}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#14261E] mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      placeholder="London"
                      className="w-full bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#133D2D]"
                    />
                    {errors.city && (
                      <p className="text-xs text-red-700 mt-1">{errors.city}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14261E] mb-1">
                      Postal Code *
                    </label>
                    <input
                      type="text"
                      value={form.postalCode}
                      onChange={(e) => updateField('postalCode', e.target.value)}
                      placeholder="10001"
                      className="w-full bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#133D2D]"
                    />
                    {errors.postalCode && (
                      <p className="text-xs text-red-700 mt-1">
                        {errors.postalCode}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14261E] mb-1">
                    Country *
                  </label>
                  <input
                    type="text"
                    value={form.country}
                    onChange={(e) => updateField('country', e.target.value)}
                    className="w-full bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#133D2D]"
                  />
                  {errors.country && (
                    <p className="text-xs text-red-700 mt-1">
                      {errors.country}
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#E6E0D2] p-4 space-y-3">
                <h3 className="font-serif text-base font-bold text-[#14261E]">
                  Payment Method
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateField('paymentMethod', PaymentMethod.CARD)
                    }
                    className={`p-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                      form.paymentMethod === PaymentMethod.CARD
                        ? 'bg-[#133D2D] text-white border-[#133D2D]'
                        : 'bg-[#FAF8F3] text-[#14261E] border-[#E6E0D2]'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Card Payment</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateField('paymentMethod', PaymentMethod.COD)
                    }
                    className={`p-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                      form.paymentMethod === PaymentMethod.COD
                        ? 'bg-[#133D2D] text-white border-[#133D2D]'
                        : 'bg-[#FAF8F3] text-[#14261E] border-[#E6E0D2]'
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                    <span>Cash on Delivery</span>
                  </button>
                </div>

                {form.paymentMethod === PaymentMethod.CARD ? (
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="block text-xs font-semibold text-[#14261E] mb-1">
                        Card Number *
                      </label>
                      <input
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
                        className="w-full bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#133D2D]"
                      />
                      {errors.cardNumber && (
                        <p className="text-xs text-red-700 mt-1">
                          {errors.cardNumber}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#14261E] mb-1">
                          Expiry (MM/YY) *
                        </label>
                        <input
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
                          className="w-full bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#133D2D]"
                        />
                        {errors.cardExpiry && (
                          <p className="text-xs text-red-700 mt-1">
                            {errors.cardExpiry}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#14261E] mb-1">
                          CVV *
                        </label>
                        <input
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
                          className="w-full bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#133D2D]"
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
                  <p className="text-xs text-[#5A655E] bg-[#F3EFE4] p-3 rounded-lg">
                    Pay in cash upon delivery. Total due on arrival:{' '}
                    <strong className="text-[#14261E] tabular-nums">
                      ${total.toFixed(2)}
                    </strong>
                    .
                  </p>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {step !== 'receipt' && cart.length > 0 && (
          <div className="p-5 bg-white border-t border-[#E6E0D2] space-y-3">
            <div className="space-y-1 text-sm tabular-nums">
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
                <span>{shippingFee === 0 ? 'Free' : `$${shippingFee.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-[#14261E] pt-2 border-t border-[#F0ECE1]">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigateTo('checkout');
                }}
                className="w-full py-3.5 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3.5 rounded-lg border border-[#E6E0D2] text-sm font-medium text-[#14261E] hover:bg-[#F3EFE4] transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="flex-1 py-3.5 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Confirming Order...'
                    : `Place Order · $${total.toFixed(2)}`}
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'receipt' && (
          <div className="p-5 bg-white border-t border-[#E6E0D2]">
            <button
              type="button"
              onClick={handleClose}
              className="w-full py-3 rounded-lg bg-[#133D2D] text-white text-sm font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
            >
              Return to Store
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
