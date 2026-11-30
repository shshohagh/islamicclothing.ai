import React from 'react';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { StoreImage } from './BrandVisuals';

export const WishlistDrawer: React.FC = () => {
  const {
    wishlistProducts,
    wishlistCount,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    clearWishlist,
    addToCart,
    setActiveProduct,
    setIsCartOpen,
  } = useStore();

  if (!isWishlistOpen) return null;

  const handleClose = () => setIsWishlistOpen(false);

  const handleBrowseShop = () => {
    handleClose();
    const el = document.getElementById('shop');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAddAllToBag = () => {
    wishlistProducts.forEach((product) => {
      addToCart(product, 1);
    });
    handleClose();
    setIsCartOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
    >
      <div className="absolute inset-0" onClick={handleClose} />

      <aside className="relative z-10 w-full max-w-md bg-[#FAF8F3] h-full flex flex-col border-l border-[#E6E0D2] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-white border-b border-[#E6E0D2] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-[#9F1239] fill-[#9F1239]" />
            <h2 className="font-serif text-xl font-bold text-[#14261E]">
              Wishlist ({wishlistCount})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {wishlistCount > 0 && (
              <button
                type="button"
                onClick={clearWishlist}
                className="text-xs font-medium text-[#5A655E] hover:text-red-700 px-2 py-1 transition-colors cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A655E] hover:bg-[#F3EFE4] hover:text-[#14261E] transition-colors cursor-pointer"
              aria-label="Close wishlist"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {wishlistProducts.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E6E0D2] p-8 text-center space-y-3 my-8">
              <Heart className="w-10 h-10 text-[#C99D44] mx-auto" />
              <p className="font-serif text-lg font-bold text-[#14261E]">
                Your wishlist is empty
              </p>
              <p className="text-sm text-[#5A655E]">
                Tap the heart icon on any thobe, kurta, panjabi, abaya, or hijab
                to save your favorites here.
              </p>
              <button
                type="button"
                onClick={handleBrowseShop}
                className="inline-flex items-center px-5 py-2.5 rounded-lg bg-[#133D2D] text-white text-xs font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {wishlistProducts.map((product) => (
                <li
                  key={product.id}
                  className="bg-white rounded-xl border border-[#E6E0D2] p-3.5 flex gap-3.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      setActiveProduct(product);
                    }}
                    className="w-20 h-24 rounded-lg overflow-hidden bg-[#F3EFE4] shrink-0 cursor-pointer"
                    aria-label={`View ${product.name}`}
                  >
                    <StoreImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover object-top"
                      fallbackLabel={product.name}
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#5A655E] truncate">
                          {product.category}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            handleClose();
                            setActiveProduct(product);
                          }}
                          className="font-serif text-sm font-bold text-[#14261E] hover:text-[#133D2D] text-left truncate block w-full cursor-pointer"
                        >
                          {product.name}
                        </button>
                        <div className="flex items-baseline gap-2 tabular-nums mt-0.5">
                          <span className="text-sm font-bold text-[#14261E]">
                            ${product.price.toFixed(2)}
                          </span>
                          <span className="text-xs text-[#5A655E] line-through">
                            ${product.originalPrice.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleWishlist(product)}
                        className="p-1.5 text-[#5A655E] hover:text-red-700 transition-colors cursor-pointer"
                        aria-label={`Remove ${product.name} from wishlist`}
                        title="Remove from Wishlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="pt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => addToCart(product, 1)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-xs font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add to Bag</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleClose();
                          setActiveProduct(product);
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-[#E6E0D2] text-xs font-medium text-[#14261E] hover:bg-[#F3EFE4] transition-colors cursor-pointer"
                      >
                        Select Size
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Drawer Footer */}
        {wishlistProducts.length > 0 && (
          <div className="p-5 bg-white border-t border-[#E6E0D2] space-y-2.5">
            <button
              type="button"
              onClick={handleAddAllToBag}
              className="w-full py-3.5 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
            >
              Add All Saved Items to Bag ({wishlistCount})
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
