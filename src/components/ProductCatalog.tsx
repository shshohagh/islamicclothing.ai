import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpDown, Heart, Ruler, ShoppingCart, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCategory } from '../types/store';
import { StoreImage } from './BrandVisuals';

const CATEGORY_TABS: ProductCategory[] = [
  ProductCategory.ALL,
  ProductCategory.MENS_THOBE,
  ProductCategory.MENS_KURTA,
  ProductCategory.MENS_PANJABI,
  ProductCategory.WOMENS_ABAYA,
  ProductCategory.WOMENS_HIJAB,
];

interface SizeOption {
  label: string;
  value: string;
}

const SIZE_OPTIONS: SizeOption[] = [
  { label: 'S', value: 'S' },
  { label: 'M', value: 'M' },
  { label: 'L', value: 'L' },
  { label: 'XL', value: 'XL' },
  { label: 'XXL', value: 'XXL' },
  { label: '52', value: '52' },
  { label: '54', value: '54' },
  { label: '56', value: '56' },
  { label: '58', value: '58' },
  { label: '60', value: '60' },
  { label: 'Standard', value: 'Standard (185×75 cm)' },
  { label: 'Maxi', value: 'Maxi (205×85 cm)' },
];

type SortOrder = 'featured' | 'new-arrivals' | 'price-asc' | 'price-desc';

export const ProductCatalog: React.FC = () => {
  const {
    products,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    showAllProducts,
    setShowAllProducts,
    setActiveProduct,
    addToCart,
    isWishlisted,
    toggleWishlist,
    openSizeGuide,
  } = useStore();

  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);

  const availableSizes = useMemo(() => {
    const categoryPool =
      selectedCategory === ProductCategory.ALL
        ? products
        : products.filter((p) => p.category === selectedCategory);
    const present = new Set(categoryPool.flatMap((p) => p.sizes));
    return SIZE_OPTIONS.filter((opt) => present.has(opt.value));
  }, [products, selectedCategory]);

  const toggleSize = (sizeValue: string) => {
    setShowAllProducts(true);
    setSelectedSizes((prev) =>
      prev.includes(sizeValue)
        ? prev.filter((s) => s !== sizeValue)
        : [...prev, sizeValue]
    );
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((item) => {
      const categoryMatch =
        selectedCategory === ProductCategory.ALL ||
        item.category === selectedCategory;
      const searchMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      const sizeMatch =
        selectedSizes.length === 0 ||
        selectedSizes.some((size) => item.sizes.includes(size));
      return categoryMatch && searchMatch && sizeMatch;
    });

    if (sortOrder === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortOrder === 'new-arrivals') {
      list = [...list].sort(
        (a, b) =>
          new Date(b.arrivalDate).getTime() - new Date(a.arrivalDate).getTime()
      );
    }

    if (
      !showAllProducts &&
      selectedCategory === ProductCategory.ALL &&
      !q &&
      selectedSizes.length === 0 &&
      sortOrder === 'featured'
    ) {
      return list.slice(0, 3);
    }

    return list;
  }, [
    products,
    selectedCategory,
    searchQuery,
    selectedSizes,
    showAllProducts,
    sortOrder,
  ]);

  return (
    <section
      id="shop"
      className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-16 pt-4"
    >
      {/* Section Heading */}
      <div className="text-center space-y-2 mb-8">
        <div className="flex items-center justify-center gap-3 text-xs font-medium text-[#5A655E]">
          <span className="h-px w-8 bg-[#C99D44]/60" aria-hidden="true" />
          <span>Our Collection</span>
          <span className="h-px w-8 bg-[#C99D44]/60" aria-hidden="true" />
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#14261E] [text-wrap:balance]">
          Featured Products
        </h2>
      </div>

      {/* Category Filter Tabs & Sort Dropdown Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
        <div
          role="tablist"
          aria-label="Filter products by category"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {CATEGORY_TABS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setSelectedSizes([]);
                  if (cat !== ProductCategory.ALL) {
                    setShowAllProducts(true);
                  }
                }}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#133D2D] text-[#FAF8F3]'
                    : 'bg-white border border-[#E6E0D2] text-[#3D4B43] hover:border-[#133D2D]/50 hover:text-[#14261E]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#133D2D] bg-[#EFEADF] px-3 py-2 rounded-lg hover:bg-[#E6E0D2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Search: &ldquo;{searchQuery}&rdquo;</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <div className="inline-flex items-center gap-2 bg-white border border-[#E6E0D2] rounded-lg px-3 py-1.5 focus-within:border-[#133D2D]">
            <ArrowUpDown
              className="w-3.5 h-3.5 text-[#5A655E] shrink-0"
              aria-hidden="true"
            />
            <label
              htmlFor="sort-order"
              className="text-xs font-medium text-[#5A655E] whitespace-nowrap"
            >
              Sort by
            </label>
            <select
              id="sort-order"
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value as SortOrder);
                setShowAllProducts(true);
              }}
              className="bg-transparent py-0.5 text-xs font-semibold text-[#14261E] focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="new-arrivals">New Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Horizontal Size Filter Bar */}
      <div
        role="group"
        aria-label="Filter products by available size"
        className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E6E0D2] rounded-xl px-4 py-3 mb-8"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14261E] mr-1 whitespace-nowrap shrink-0">
            <Ruler className="w-3.5 h-3.5 text-[#C99D44]" aria-hidden="true" />
            <span>Size</span>
          </span>

          <button
            type="button"
            onClick={() => setSelectedSizes([])}
            aria-pressed={selectedSizes.length === 0}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedSizes.length === 0
                ? 'bg-[#133D2D] text-[#FAF8F3]'
                : 'bg-[#FAF8F3] border border-[#E6E0D2] text-[#3D4B43] hover:border-[#133D2D]/50 hover:text-[#14261E]'
            }`}
          >
            All Sizes
          </button>

          {availableSizes.map((opt) => {
            const active = selectedSizes.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleSize(opt.value)}
                aria-pressed={active}
                className={`min-w-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#133D2D] text-[#FAF8F3]'
                    : 'bg-[#FAF8F3] border border-[#E6E0D2] text-[#14261E] hover:border-[#133D2D]/50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 ml-auto">
          {selectedSizes.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedSizes([])}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#5A655E] hover:text-[#14261E] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Clear sizes ({selectedSizes.length})</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              openSizeGuide(
                selectedCategory !== ProductCategory.ALL
                  ? selectedCategory
                  : undefined
              )
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#133D2D] hover:text-[#C99D44] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Size Guide</span>
          </button>
        </div>
      </div>

      {/* Empty Search / Filter State */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E6E0D2] rounded-xl p-12 text-center space-y-3">
          <p className="font-serif text-xl font-semibold text-[#14261E]">
            No garments match your current filter
          </p>
          <p className="text-sm text-[#5A655E]">
            Try adjusting your selected sizes, clearing your search, or viewing
            all modest styles.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory(ProductCategory.ALL);
              setSearchQuery('');
              setSelectedSizes([]);
              setShowAllProducts(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#133D2D] text-white text-xs font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredProducts.map((product) => {
            const saved = isWishlisted(product.id);
            return (
              <article
                key={product.id}
                className="group bg-white rounded-xl border border-[#E6E0D2] overflow-hidden flex flex-col hover:border-[#133D2D]/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
              >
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
                        saved
                          ? 'text-[#9F1239] fill-[#9F1239]'
                          : 'text-[#3D4B43]'
                      }`}
                    />
                  </button>
                </div>

              <div className="p-4 sm:p-5 flex items-end justify-between gap-4 border-t border-[#F0ECE1] flex-1">
                <div className="min-w-0 space-y-1">
                  <p className="text-xs text-[#5A655E] flex items-center gap-1.5">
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
                    className="block text-left font-serif text-lg font-semibold text-[#14261E] hover:text-[#133D2D] truncate cursor-pointer"
                  >
                    {product.name}
                  </button>
                  <p className="text-[11px] text-[#5A655E] truncate">
                    Sizes: {product.sizes.map((s) => s.replace(/\s*\(.*?\)/, '')).join(', ')}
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
          })}
        </div>
      )}

      {/* View More / Collapse Toggle */}
      <div className="mt-10 text-center">
        <button
          type="button"
          onClick={() => {
            if (
              showAllProducts &&
              selectedCategory === ProductCategory.ALL &&
              !searchQuery &&
              selectedSizes.length === 0
            ) {
              setShowAllProducts(false);
            } else {
              setSelectedCategory(ProductCategory.ALL);
              setSearchQuery('');
              setSelectedSizes([]);
              setShowAllProducts(true);
            }
          }}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>
            {showAllProducts &&
            selectedCategory === ProductCategory.ALL &&
            !searchQuery &&
            selectedSizes.length === 0
              ? 'Show Featured Selection'
              : 'View More Products'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
