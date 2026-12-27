import React from 'react';
import { Heart, ShoppingCart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/store';
import { StoreImage } from './BrandVisuals';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { setActiveProduct, addToCart, isWishlisted, toggleWishlist } =
    useStore();
  const saved = isWishlisted(product.id);

  return (
    <article className="group bg-white rounded-xl border border-[#E6E0D2] overflow-hidden flex flex-col hover:border-[#133D2D]/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F3EFE4]">
        <button
          type="button"
          onClick={() => setActiveProduct(product)}
          className="w-full h-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#133D2D]"
          aria-label={`View details for ${product.name}`}
        >
          <StoreImage
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
            fallbackLabel={product.name}
          />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product);
          }}
          aria-pressed={saved}
          aria-label={
            saved
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          title={saved ? 'Saved in Wishlist' : 'Save to Wishlist'}
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/95 border border-[#E6E0D2] shadow-sm flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              saved ? 'text-[#9F1239] fill-[#9F1239]' : 'text-[#3D4B43]'
            }`}
          />
        </button>
      </div>

      <div className="p-4 sm:p-5 flex items-end justify-between gap-4 border-t border-[#F0ECE1] flex-1">
        <div className="min-w-0 space-y-1">
          <p className="text-xs text-[#5A655E] flex items-center gap-1.5 truncate">
            <span>{product.category}</span>
            {product.tag && (
              <>
                <span aria-hidden="true">·</span>
                <span>{product.tag}</span>
              </>
            )}
          </p>
          <button
            type="button"
            onClick={() => setActiveProduct(product)}
            className="block text-left font-serif text-lg font-semibold text-[#14261E] hover:text-[#133D2D] truncate cursor-pointer max-w-full"
          >
            {product.name}
          </button>
          <p className="text-[11px] text-[#5A655E] truncate">
            Sizes:{' '}
            {product.sizes
              .map((s) => s.replace(/\s*\(.*?\)/, ''))
              .join(', ')}
          </p>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-base font-bold text-[#14261E]">
              ${product.price.toFixed(2)}
            </span>
            <span className="text-xs text-[#5A655E] line-through">
              ${product.originalPrice.toFixed(2)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => addToCart(product, 1)}
          className="w-10 h-10 rounded-lg bg-[#133D2D] text-[#FAF8F3] hover:bg-[#194E3A] active:scale-95 transition-all flex items-center justify-center shrink-0 cursor-pointer"
          aria-label={`Add ${product.name} to shopping bag`}
          title="Add to Bag"
        >
          <ShoppingCart className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
};
