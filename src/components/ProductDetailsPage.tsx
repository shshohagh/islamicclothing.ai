import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { validatePositiveInteger } from '../utils/validation';
import { StoreImage } from './BrandVisuals';
import { ProductCard } from './ProductCard';

type DetailTab = 'fabric' | 'care' | 'shipping';

export const ProductDetailsPage: React.FC = () => {
  const {
    products,
    activeProductSlug,
    navigateTo,
    addToCart,
    setIsCartOpen,
    isWishlisted,
    toggleWishlist,
    openSizeGuide,
  } = useStore();

  const product = useMemo(() => {
    if (!activeProductSlug) return null;
    return (
      products.find(
        (p) => p.slug.toLowerCase() === activeProductSlug.toLowerCase()
      ) ?? null
    );
  }, [products, activeProductSlug]);

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [qtyError, setQtyError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>('fabric');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0]);
      setSelectedColor(product.colors[0].name);
      setQuantity(1);
      setQtyError(null);
      setActiveTab('fabric');
    }
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const others = products.filter((p) => p.id !== product.id);
    const sameCategory = others.filter((p) => p.category === product.category);
    const rest = others.filter((p) => p.category !== product.category);
    return [...sameCategory, ...rest].slice(0, 3);
  }, [products, product]);

  if (!product) {
    return (
      <div className="bg-[#FAF8F3] min-h-[60vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white border border-[#E6E0D2] rounded-2xl p-8 text-center space-y-4">
          <h1 className="font-serif text-2xl font-bold text-[#14261E]">
            Product Not Found
          </h1>
          <p className="text-sm text-[#5A655E]">
            The garment you are looking for is currently unavailable or may have
            moved.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('shop')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shop</span>
          </button>
        </div>
      </div>
    );
  }

  const saved = isWishlisted(product.id);
  const savingsAmount = Math.max(0, product.originalPrice - product.price);
  const savingsPercent =
    product.originalPrice > 0
      ? Math.round((savingsAmount / product.originalPrice) * 100)
      : 0;

  const handleQtyChange = (next: number) => {
    const err = validatePositiveInteger(next, 1, 20, 'Quantity');
    setQtyError(err);
    if (!err) {
      setQuantity(next);
    }
  };

  const handleAdd = (goToCheckout: boolean) => {
    const err = validatePositiveInteger(quantity, 1, 20, 'Quantity');
    if (err) {
      setQtyError(err);
      return;
    }
    addToCart(product, quantity, selectedSize, selectedColor);
    if (goToCheckout) {
      setIsCartOpen(false);
      navigateTo('checkout');
    }
  };

  return (
    <div className="bg-[#FAF8F3]">
      {/* Breadcrumb Navigation */}
      <div className="border-b border-[#E6E0D2] bg-[#F4F0E6]/60">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3 flex items-center flex-wrap gap-2 text-xs text-[#5A655E]">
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
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: product.category })}
            className="hover:text-[#133D2D] transition-colors cursor-pointer"
          >
            {product.category}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[#9AA59F]" aria-hidden="true" />
          <span className="text-[#14261E] font-medium" aria-current="page">
            {product.name}
          </span>
        </div>
      </div>

      {/* Main Product Showcase */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Garment Photography */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden border border-[#E6E0D2] bg-[#F3EFE4]">
              <StoreImage
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover object-top"
                fallbackLabel={product.name}
              />
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-pressed={saved}
                aria-label={
                  saved
                    ? `Remove ${product.name} from wishlist`
                    : `Save ${product.name} to wishlist`
                }
                title={saved ? 'Saved in Wishlist' : 'Save to Wishlist'}
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/95 border border-[#E6E0D2] shadow-sm flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${
                    saved ? 'text-[#9F1239] fill-[#9F1239]' : 'text-[#3D4B43]'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-white border border-[#E6E0D2] rounded-xl py-3 px-2">
                <p className="text-[11px] text-[#5A655E]">Availability</p>
                <p className="text-xs font-semibold text-[#14261E] mt-0.5 tabular-nums">
                  {product.stockCount} in stock
                </p>
              </div>
              <div className="bg-white border border-[#E6E0D2] rounded-xl py-3 px-2">
                <p className="text-[11px] text-[#5A655E]">Sizes</p>
                <p className="text-xs font-semibold text-[#14261E] mt-0.5">
                  {product.sizes.length} options
                </p>
              </div>
              <div className="bg-white border border-[#E6E0D2] rounded-xl py-3 px-2">
                <p className="text-[11px] text-[#5A655E]">Returns</p>
                <p className="text-xs font-semibold text-[#14261E] mt-0.5">
                  30 Days Easy
                </p>
              </div>
            </div>
          </div>

          {/* Right: Purchase & Specification Panel */}
          <div className="lg:col-span-6 space-y-6 lg:sticky lg:top-24">
            <div className="space-y-2.5 border-b border-[#E6E0D2] pb-5">
              <p className="text-xs font-medium text-[#5A655E]">
                <span className="text-[#C99D44] font-semibold">
                  {product.category}
                </span>
                {product.tag && (
                  <>
                    <span className="mx-2 text-[#C8C0B0]" aria-hidden="true">
                      &middot;
                    </span>
                    <span>{product.tag}</span>
                  </>
                )}
                <span className="mx-2 text-[#C8C0B0]" aria-hidden="true">
                  &middot;
                </span>
                <span>{product.stockCount} in stock</span>
              </p>

              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#14261E] leading-tight">
                {product.name}
              </h1>

              <div className="flex items-baseline flex-wrap gap-3 pt-1 tabular-nums">
                <span className="text-3xl font-bold text-[#14261E]">
                  ${product.price.toFixed(2)}
                </span>
                {savingsAmount > 0 && (
                  <>
                    <span className="text-base text-[#5A655E] line-through">
                      ${product.originalPrice.toFixed(2)}
                    </span>
                    <span className="text-xs font-semibold text-[#133D2D]">
                      Save ${savingsAmount.toFixed(2)} ({savingsPercent}%)
                    </span>
                  </>
                )}
              </div>
            </div>

            <p className="text-sm sm:text-base text-[#3D4B43] leading-relaxed">
              {product.description}
            </p>

            {/* Color Selection */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#14261E]">
                Color:{' '}
                <span className="font-normal text-[#5A655E]">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((color) => {
                  const active = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color.name)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                        active
                          ? 'border-[#133D2D] bg-white text-[#14261E] ring-1 ring-[#133D2D]/20'
                          : 'border-[#E6E0D2] bg-white/70 text-[#5A655E] hover:border-[#133D2D]/50'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selection */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#14261E]">
                  Select Size:{' '}
                  <span className="font-normal text-[#5A655E]">{selectedSize}</span>
                </p>
                <button
                  type="button"
                  onClick={() => openSizeGuide(product.category)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#133D2D] hover:text-[#C99D44] transition-colors cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[48px] px-3.5 py-2.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#133D2D] text-white border-[#133D2D]'
                          : 'bg-white text-[#14261E] border-[#E6E0D2] hover:border-[#133D2D]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Actions */}
            <div className="space-y-3 pt-2 border-t border-[#E6E0D2]">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[#E6E0D2] rounded-lg bg-white h-12">
                  <button
                    type="button"
                    onClick={() => handleQtyChange(quantity - 1)}
                    className="w-11 h-full flex items-center justify-center text-[#14261E] hover:bg-[#F3EFE4] rounded-l-lg cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={quantity}
                    onChange={(e) => handleQtyChange(Number(e.target.value))}
                    aria-label="Quantity"
                    className="w-12 text-center text-sm font-semibold tabular-nums bg-transparent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleQtyChange(quantity + 1)}
                    className="w-11 h-full flex items-center justify-center text-[#14261E] hover:bg-[#F3EFE4] rounded-r-lg cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleAdd(false)}
                  className="flex-1 h-12 inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-pressed={saved}
                  aria-label={
                    saved
                      ? `Remove ${product.name} from wishlist`
                      : `Save ${product.name} to wishlist`
                  }
                  className="w-12 h-12 rounded-lg border border-[#E6E0D2] bg-white flex items-center justify-center hover:border-[#133D2D] transition-colors shrink-0 cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      saved ? 'text-[#9F1239] fill-[#9F1239]' : 'text-[#14261E]'
                    }`}
                  />
                </button>
              </div>

              {qtyError && <p className="text-xs text-red-700">{qtyError}</p>}

              <button
                type="button"
                onClick={() => handleAdd(true)}
                className="w-full py-3 rounded-lg border border-[#133D2D] text-[#133D2D] text-sm font-semibold hover:bg-[#133D2D]/5 transition-colors cursor-pointer"
              >
                Buy Now &amp; Open Checkout
              </button>
            </div>

            {/* Trust Assurances */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-[#4A5650]">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#C99D44] shrink-0" />
                <span>Free shipping over $50</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-[#C99D44] shrink-0" />
                <span>30-day easy exchanges</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C99D44] shrink-0" />
                <span>Quality inspected</span>
              </div>
            </div>

            {/* Details, Care & Shipping Tabs */}
            <div className="bg-white border border-[#E6E0D2] rounded-2xl overflow-hidden">
              <div
                role="tablist"
                aria-label="Product specifications"
                className="flex border-b border-[#E6E0D2] bg-[#FAF8F3]/60"
              >
                {[
                  { id: 'fabric' as const, label: 'Fabric & Fit' },
                  { id: 'care' as const, label: 'Care Guide' },
                  { id: 'shipping' as const, label: 'Shipping & Returns' },
                ].map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex-1 py-3 px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#133D2D] border-b-2 border-[#133D2D]'
                          : 'text-[#5A655E] hover:text-[#14261E]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="p-5 text-sm text-[#3D4B43] leading-relaxed space-y-2">
                {activeTab === 'fabric' && (
                  <>
                    <p>
                      <strong className="text-[#14261E]">Composition:</strong>{' '}
                      {product.fabric}
                    </p>
                    <p>
                      Thoughtfully cut for relaxed movement and dignified drape
                      across everyday routines, Jumu&rsquo;ah, and formal
                      gatherings.
                    </p>
                  </>
                )}
                {activeTab === 'care' && (
                  <>
                    <p>
                      <strong className="text-[#14261E]">Instructions:</strong>{' '}
                      {product.care}
                    </p>
                    <p>
                      Washing inside-out in cool water preserves weave softness,
                      color depth, and collar embroidery over repeated wears.
                    </p>
                  </>
                )}
                {activeTab === 'shipping' && (
                  <ul className="space-y-1.5 text-sm">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#133D2D] mt-0.5 shrink-0" />
                      <span>
                        Free tracked worldwide shipping on orders over $50 ($7.99
                        flat rate under $50).
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#133D2D] mt-0.5 shrink-0" />
                      <span>
                        Unworn garments with original tags can be exchanged or
                        returned within 30 days.
                      </span>
                    </li>
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-[#E6E0D2] bg-white">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C99D44]">
                  You May Also Like
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14261E]">
                  Complete Your Wardrobe
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('shop')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#133D2D] hover:text-[#194E3A] transition-colors cursor-pointer self-start sm:self-auto"
              >
                <span>View Full Shop</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((related) => (
                <ProductCard key={related.id} product={related} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
