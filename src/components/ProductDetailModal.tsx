import React, { useEffect, useState } from 'react';
import { Check, Heart, Minus, Plus, RotateCcw, Ruler, Truck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { validatePositiveInteger } from '../utils/validation';
import { StoreImage } from './BrandVisuals';

export const ProductDetailModal: React.FC = () => {
  const {
    activeProduct,
    setActiveProduct,
    addToCart,
    setIsCartOpen,
    isWishlisted,
    toggleWishlist,
    openSizeGuide,
  } = useStore();

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [qtyError, setQtyError] = useState<string | null>(null);

  useEffect(() => {
    if (activeProduct) {
      setSelectedSize(activeProduct.sizes[0]);
      setSelectedColor(activeProduct.colors[0].name);
      setQuantity(1);
      setQtyError(null);
    }
  }, [activeProduct]);

  if (!activeProduct) return null;

  const handleQtyChange = (next: number) => {
    const err = validatePositiveInteger(next, 1, 20, 'Quantity');
    setQtyError(err);
    if (!err) {
      setQuantity(next);
    }
  };

  const handleAdd = (openCartAfter: boolean) => {
    const err = validatePositiveInteger(quantity, 1, 20, 'Quantity');
    if (err) {
      setQtyError(err);
      return;
    }
    addToCart(activeProduct, quantity, selectedSize, selectedColor);
    setActiveProduct(null);
    if (openCartAfter) {
      setIsCartOpen(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={activeProduct.name}
    >
      <div
        className="absolute inset-0"
        onClick={() => setActiveProduct(null)}
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#FAF8F3] rounded-2xl border border-[#E6E0D2] shadow-2xl grid grid-cols-1 md:grid-cols-12">
        <button
          type="button"
          onClick={() => setActiveProduct(null)}
          className="absolute right-3.5 top-3.5 z-20 w-9 h-9 rounded-full bg-white/90 border border-[#E6E0D2] flex items-center justify-center text-[#14261E] hover:bg-white cursor-pointer"
          aria-label="Close product details"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Product Image */}
        <div className="md:col-span-6 bg-[#F3EFE4] aspect-[4/5] md:aspect-auto md:h-full">
          <StoreImage
            src={activeProduct.image}
            alt={activeProduct.name}
            className="w-full h-full object-cover object-top"
            fallbackLabel={activeProduct.name}
          />
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="md:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-xs text-[#5A655E] flex items-center gap-1.5">
                <span>{activeProduct.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeProduct.stockCount} in stock</span>
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14261E]">
                {activeProduct.name}
              </h2>
              <div className="flex items-baseline gap-2.5 tabular-nums pt-1">
                <span className="text-2xl font-bold text-[#14261E]">
                  ${activeProduct.price.toFixed(2)}
                </span>
                <span className="text-sm text-[#5A655E] line-through">
                  ${activeProduct.originalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            <p className="text-sm text-[#3D4B43] leading-relaxed">
              {activeProduct.description}
            </p>

            {/* Color Swatches */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#14261E]">
                Color: <span className="font-normal text-[#5A655E]">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {activeProduct.colors.map((color) => {
                  const active = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color.name)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                        active
                          ? 'border-[#133D2D] bg-white text-[#14261E]'
                          : 'border-[#E6E0D2] bg-white/60 text-[#5A655E] hover:border-[#133D2D]/50'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#14261E]">Size</p>
                <button
                  type="button"
                  onClick={() => openSizeGuide(activeProduct.category)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#133D2D] hover:text-[#C99D44] transition-colors cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeProduct.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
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

            {/* Fabric & Care */}
            <div className="bg-white rounded-xl border border-[#E6E0D2] p-3.5 text-xs space-y-1.5 text-[#3D4B43]">
              <p>
                <strong className="text-[#14261E]">Fabric:</strong>{' '}
                {activeProduct.fabric}
              </p>
              <p>
                <strong className="text-[#14261E]">Care:</strong>{' '}
                {activeProduct.care}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-[#E6E0D2]">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E6E0D2] rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => handleQtyChange(quantity - 1)}
                  className="w-10 h-10 flex items-center justify-center text-[#14261E] hover:bg-[#F3EFE4] rounded-l-lg cursor-pointer"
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
                  className="w-10 h-10 flex items-center justify-center text-[#14261E] hover:bg-[#F3EFE4] rounded-r-lg cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleAdd(false)}
                className="flex-1 py-3 px-4 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
              >
                Add to Bag
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(activeProduct)}
                aria-pressed={isWishlisted(activeProduct.id)}
                aria-label={
                  isWishlisted(activeProduct.id)
                    ? `Remove ${activeProduct.name} from wishlist`
                    : `Save ${activeProduct.name} to wishlist`
                }
                title={
                  isWishlisted(activeProduct.id)
                    ? 'Saved in Wishlist'
                    : 'Save to Wishlist'
                }
                className="w-11 h-11 rounded-lg border border-[#E6E0D2] bg-white flex items-center justify-center hover:border-[#133D2D] transition-colors shrink-0 cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWishlisted(activeProduct.id)
                      ? 'text-[#9F1239] fill-[#9F1239]'
                      : 'text-[#14261E]'
                  }`}
                />
              </button>
            </div>

            {qtyError && <p className="text-xs text-red-700">{qtyError}</p>}

            <button
              type="button"
              onClick={() => handleAdd(true)}
              className="w-full py-2.5 rounded-lg border border-[#133D2D] text-[#133D2D] text-xs font-semibold hover:bg-[#133D2D]/5 transition-colors cursor-pointer"
            >
              Buy Now &amp; Open Checkout
            </button>

            <div className="flex items-center justify-between text-[11px] text-[#5A655E] pt-1">
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#133D2D]" /> Free shipping over $50
              </span>
              <span className="inline-flex items-center gap-1">
                <RotateCcw className="w-3.5 h-3.5 text-[#133D2D]" /> 30-day returns
              </span>
              <span className="inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-[#133D2D]" /> Quality assured
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
