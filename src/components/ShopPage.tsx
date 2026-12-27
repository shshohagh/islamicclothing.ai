import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  ChevronRight,
  RotateCcw,
  Ruler,
  Search,
  SlidersHorizontal,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCategory } from '../types/store';
import { ProductCard } from './ProductCard';

const CATEGORY_OPTIONS: ProductCategory[] = [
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
type PriceRangeKey = 'all' | 'under-30' | '30-45' | 'over-45';

const PRICE_RANGES: { key: PriceRangeKey; label: string }[] = [
  { key: 'all', label: 'All Prices' },
  { key: 'under-30', label: 'Under $30' },
  { key: '30-45', label: '$30 – $45' },
  { key: 'over-45', label: '$45 & Above' },
];

export const ShopPage: React.FC = () => {
  const {
    products,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    openSizeGuide,
    navigateTo,
    applyPromoCode,
    setIsCartOpen,
  } = useStore();

  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<PriceRangeKey>('all');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      [ProductCategory.ALL]: products.length,
    };
    for (const p of products) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [products]);

  const availableSizes = useMemo(() => {
    const pool =
      selectedCategory === ProductCategory.ALL
        ? products
        : products.filter((p) => p.category === selectedCategory);
    const present = new Set(pool.flatMap((p) => p.sizes));
    return SIZE_OPTIONS.filter((opt) => present.has(opt.value));
  }, [products, selectedCategory]);

  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) {
      for (const c of p.colors) {
        if (!map.has(c.name)) {
          map.set(c.name, c.hex);
        }
      }
    }
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const toggleSize = (sizeValue: string) => {
    setSelectedSizes((prev) =>
      prev.includes(sizeValue)
        ? prev.filter((s) => s !== sizeValue)
        : [...prev, sizeValue]
    );
  };

  const toggleColor = (colorName: string) => {
    setSelectedColors((prev) =>
      prev.includes(colorName)
        ? prev.filter((c) => c !== colorName)
        : [...prev, colorName]
    );
  };

  const resetAllFilters = () => {
    setSelectedCategory(ProductCategory.ALL);
    setSearchQuery('');
    setSelectedSizes([]);
    setSelectedColors([]);
    setPriceRange('all');
    setSortOrder('featured');
  };

  const activeFilterCount =
    (selectedCategory !== ProductCategory.ALL ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0) +
    selectedSizes.length +
    selectedColors.length +
    (priceRange !== 'all' ? 1 : 0);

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
        item.description.toLowerCase().includes(q) ||
        item.fabric.toLowerCase().includes(q);

      const sizeMatch =
        selectedSizes.length === 0 ||
        selectedSizes.some((size) => item.sizes.includes(size));

      const colorMatch =
        selectedColors.length === 0 ||
        selectedColors.some((col) => item.colors.some((c) => c.name === col));

      let priceMatch = true;
      if (priceRange === 'under-30') {
        priceMatch = item.price < 30;
      } else if (priceRange === '30-45') {
        priceMatch = item.price >= 30 && item.price <= 45;
      } else if (priceRange === 'over-45') {
        priceMatch = item.price > 45;
      }

      return (
        categoryMatch && searchMatch && sizeMatch && colorMatch && priceMatch
      );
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

    return list;
  }, [
    products,
    selectedCategory,
    searchQuery,
    selectedSizes,
    selectedColors,
    priceRange,
    sortOrder,
  ]);

  const filterPanelContent = (
    <div className="space-y-6">
      {/* Search within Shop */}
      <div className="space-y-2">
        <label
          htmlFor="shop-sidebar-search"
          className="block font-serif text-sm font-bold text-[#14261E]"
        >
          Search Collection
        </label>
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#5A655E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="shop-sidebar-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Thobe, kurta, linen..."
            className="w-full bg-[#FAF8F3] border border-[#E6E0D2] rounded-lg pl-9 pr-8 py-2 text-xs text-[#14261E] placeholder:text-[#5A655E]/75 focus:outline-none focus:border-[#133D2D]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#5A655E] hover:text-[#14261E] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category List */}
      <div className="space-y-2.5 pt-5 border-t border-[#F0ECE1]">
        <h3 className="font-serif text-sm font-bold text-[#14261E]">
          Categories
        </h3>
        <div className="space-y-1" role="radiogroup" aria-label="Filter by category">
          {CATEGORY_OPTIONS.map((cat) => {
            const active = selectedCategory === cat;
            const count = categoryCounts[cat] ?? 0;
            return (
              <button
                key={cat}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setSelectedCategory(cat);
                  setSelectedSizes([]);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#133D2D] text-[#FAF8F3]'
                    : 'text-[#3D4B43] hover:bg-[#F3EFE4] hover:text-[#14261E]'
                }`}
              >
                <span className="truncate">{cat}</span>
                <span
                  className={`tabular-nums ${
                    active ? 'text-[#E2BA64]' : 'text-[#5A655E]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Size Multi-Select */}
      <div className="space-y-2.5 pt-5 border-t border-[#F0ECE1]">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-serif text-sm font-bold text-[#14261E]">Size</h3>
          <button
            type="button"
            onClick={() =>
              openSizeGuide(
                selectedCategory !== ProductCategory.ALL
                  ? selectedCategory
                  : undefined
              )
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#133D2D] hover:text-[#C99D44] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Size Guide</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {availableSizes.map((opt) => {
            const active = selectedSizes.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleSize(opt.value)}
                aria-pressed={active}
                className={`min-w-[38px] px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#133D2D] text-[#FAF8F3]'
                    : 'bg-[#FAF8F3] border border-[#E6E0D2] text-[#14261E] hover:border-[#133D2D]/60'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2.5 pt-5 border-t border-[#F0ECE1]">
        <h3 className="font-serif text-sm font-bold text-[#14261E]">Price</h3>
        <div className="space-y-1" role="radiogroup" aria-label="Filter by price range">
          {PRICE_RANGES.map((range) => {
            const active = priceRange === range.key;
            return (
              <button
                key={range.key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setPriceRange(range.key)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#133D2D] text-[#FAF8F3]'
                    : 'text-[#3D4B43] hover:bg-[#F3EFE4] hover:text-[#14261E]'
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Swatches */}
      <div className="space-y-2.5 pt-5 border-t border-[#F0ECE1]">
        <h3 className="font-serif text-sm font-bold text-[#14261E]">Color</h3>
        <div className="flex flex-wrap gap-2">
          {availableColors.map((col) => {
            const active = selectedColors.includes(col.name);
            return (
              <button
                key={col.name}
                type="button"
                onClick={() => toggleColor(col.name)}
                aria-pressed={active}
                title={col.name}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#133D2D] bg-[#F3EFE4] text-[#14261E]'
                    : 'border-[#E6E0D2] bg-[#FAF8F3] text-[#3D4B43] hover:border-[#133D2D]/50'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: col.hex }}
                  aria-hidden="true"
                />
                <span className="truncate">{col.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <div className="pt-4 border-t border-[#F0ECE1]">
          <button
            type="button"
            onClick={resetAllFilters}
            className="w-full py-2.5 rounded-lg border border-[#E6E0D2] text-xs font-semibold text-[#14261E] hover:bg-[#F3EFE4] transition-colors cursor-pointer"
          >
            Clear All Filters ({activeFilterCount})
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-[#FAF8F3]">
      {/* Page Header & Breadcrumb */}
      <section className="bg-gradient-to-b from-[#FAF8F3] to-[#F3EFE4] border-b border-[#E6E0D2]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-9 sm:py-12 space-y-4">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[#5A655E]"
          >
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="hover:text-[#133D2D] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setSelectedCategory(ProductCategory.ALL)}
              className={
                selectedCategory === ProductCategory.ALL
                  ? 'text-[#14261E] font-medium'
                  : 'hover:text-[#133D2D] transition-colors cursor-pointer'
              }
            >
              Shop
            </button>
            {selectedCategory !== ProductCategory.ALL && (
              <>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="text-[#14261E] font-medium">
                  {selectedCategory}
                </span>
              </>
            )}
          </nav>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#14261E] leading-tight [text-wrap:balance]">
                {selectedCategory === ProductCategory.ALL
                  ? 'The Full Collection'
                  : selectedCategory}
              </h1>
              <p className="text-sm sm:text-base text-[#4E5A53]">
                Thoughtfully tailored thobes, kurtas, linen panjabis, Nida crepe
                abayas, and featherlight chiffon hijabs designed for daily
                comfort and timeless dignity.
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs text-[#5A655E] shrink-0">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Truck className="w-4 h-4 text-[#133D2D]" aria-hidden="true" />
                <span>Free Shipping $50+</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <RotateCcw
                  className="w-4 h-4 text-[#133D2D]"
                  aria-hidden="true"
                />
                <span>30-Day Returns</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog Layout: Sidebar Filters + Product Grid */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Sidebar Filters */}
          <aside
            aria-label="Catalog Filters"
            className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-[#E6E0D2] p-5 sticky top-28"
          >
            {filterPanelContent}
          </aside>

          {/* Right Product Area */}
          <div className="lg:col-span-9 space-y-6">
            {/* Toolbar: Result count + Mobile filter toggle + Sort */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E6E0D2]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((prev) => !prev)}
                  className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#E6E0D2] text-xs font-semibold text-[#14261E] hover:border-[#133D2D] transition-colors cursor-pointer"
                  aria-expanded={mobileFiltersOpen}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    Filters
                    {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                  </span>
                </button>

                <p className="text-xs sm:text-sm text-[#5A655E] tabular-nums">
                  Showing{' '}
                  <strong className="font-semibold text-[#14261E]">
                    {filteredProducts.length}
                  </strong>{' '}
                  of {products.length} garments
                </p>
              </div>

              <div className="inline-flex items-center gap-2 bg-white border border-[#E6E0D2] rounded-lg px-3 py-1.5 focus-within:border-[#133D2D]">
                <ArrowUpDown
                  className="w-3.5 h-3.5 text-[#5A655E] shrink-0"
                  aria-hidden="true"
                />
                <label
                  htmlFor="shop-sort-order"
                  className="text-xs font-medium text-[#5A655E] whitespace-nowrap"
                >
                  Sort by
                </label>
                <select
                  id="shop-sort-order"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                  className="bg-transparent py-0.5 text-xs font-semibold text-[#14261E] focus:outline-none cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="new-arrivals">New Arrivals</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Collapsible Mobile Filter Panel */}
            {mobileFiltersOpen && (
              <div className="lg:hidden bg-white rounded-2xl border border-[#E6E0D2] p-5">
                {filterPanelContent}
              </div>
            )}

            {/* Active Filter Summary Row */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#5A655E] mr-1">Active:</span>
                {selectedCategory !== ProductCategory.ALL && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory(ProductCategory.ALL);
                      setSelectedSizes([]);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EFEADF] text-[#14261E] font-medium hover:bg-[#E6E0D2] cursor-pointer"
                  >
                    <span>{selectedCategory}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EFEADF] text-[#14261E] font-medium hover:bg-[#E6E0D2] cursor-pointer"
                  >
                    <span>&ldquo;{searchQuery.trim()}&rdquo;</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {priceRange !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setPriceRange('all')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EFEADF] text-[#14261E] font-medium hover:bg-[#E6E0D2] cursor-pointer"
                  >
                    <span>
                      {PRICE_RANGES.find((r) => r.key === priceRange)?.label}
                    </span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {selectedSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EFEADF] text-[#14261E] font-medium hover:bg-[#E6E0D2] cursor-pointer"
                  >
                    <span>Size {size.replace(/\s*\(.*?\)/, '')}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
                {selectedColors.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => toggleColor(col)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EFEADF] text-[#14261E] font-medium hover:bg-[#E6E0D2] cursor-pointer"
                  >
                    <span>{col}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-[#133D2D] font-semibold hover:underline ml-1 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Product Grid or Empty State */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white border border-[#E6E0D2] rounded-2xl p-12 text-center space-y-3">
                <p className="font-serif text-xl font-semibold text-[#14261E]">
                  No garments match your selected filters
                </p>
                <p className="text-sm text-[#5A655E]">
                  Try removing a size, price range, or color filter to explore
                  more styles.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#133D2D] text-white text-xs font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* First-Order Offer Strip at Bottom of Shop Page */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-14">
        <div className="rounded-2xl bg-[#133D2D] text-[#FAF8F3] border border-[#1E533E] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#194E3A] border border-[#E2BA64]/30 flex items-center justify-center shrink-0">
              <Tag className="w-5 h-5 text-[#E2BA64]" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#FAF8F3]">
                Save 20% on Your First Order
              </h2>
              <p className="text-xs sm:text-sm text-[#D6DFD9]">
                Apply promo code <strong className="text-[#E2BA64]">FIRST20</strong>{' '}
                in your bag at checkout.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={async () => {
              await applyPromoCode('FIRST20');
              setIsCartOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#E2BA64] text-[#14261E] text-sm font-bold hover:bg-[#ECC97C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Apply FIRST20</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
