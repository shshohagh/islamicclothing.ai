import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { STORE_PRODUCTS } from '../data/catalog';
import { ADMIN_EMAIL, auth, googleProvider } from '../firebase';
import {
  ensureUserProfile,
  listOrdersFromFirestore,
  loadUserWishlist,
  removeWishlistItem,
  saveWishlistItem,
} from '../services/firebaseDb';
import { storeApi } from '../services/storeApi';
import {
  CartItem,
  OrderReceipt,
  Product,
  ProductCategory,
} from '../types/store';

export type StorePage =
  | 'home'
  | 'shop'
  | 'about'
  | 'blog'
  | 'contact'
  | 'product'
  | 'checkout';

const PAGE_PATHS: Record<Exclude<StorePage, 'product'>, string> = {
  home: '/',
  shop: '/shop',
  about: '/about',
  blog: '/blog',
  contact: '/contact',
  checkout: '/checkout',
};

function getProductSlugFromPath(pathname: string): string | null {
  const normalized = pathname.toLowerCase().replace(/\/+$/, '');
  const match = normalized.match(/^\/product\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getPageFromPath(pathname: string): StorePage {
  const normalized = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (normalized === '/shop' || normalized.startsWith('/shop/')) return 'shop';
  if (normalized === '/about' || normalized.startsWith('/about/')) return 'about';
  if (normalized === '/blog' || normalized.startsWith('/blog/')) return 'blog';
  if (normalized === '/contact' || normalized.startsWith('/contact/')) return 'contact';
  if (normalized === '/checkout' || normalized.startsWith('/checkout/')) return 'checkout';
  if (getProductSlugFromPath(normalized)) return 'product';
  return 'home';
}

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface NavigateOptions {
  category?: ProductCategory;
  sectionId?: string;
  productSlug?: string;
}

interface StoreContextValue {
  currentPage: StorePage;
  activeProductSlug: string | null;
  openProductPage: (product: Product) => void;
  navigateTo: (page: StorePage, options?: NavigateOptions) => void;
  products: Product[];
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  promoCode: string | null;
  discountPercent: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  isOffline: boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  selectedCategory: ProductCategory;
  setSelectedCategory: (category: ProductCategory) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  showAllProducts: boolean;
  setShowAllProducts: (show: boolean) => void;
  activeProduct: Product | null;
  setActiveProduct: (product: Product | null) => void;
  wishlistIds: string[];
  wishlistProducts: Product[];
  wishlistCount: number;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: Product) => void;
  clearWishlist: () => void;
  recentOrders: OrderReceipt[];
  addToCart: (product: Product, quantity?: number, size?: string, color?: string) => void;
  updateQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => Promise<boolean>;
  removePromoCode: () => void;
  recordOrder: (receipt: OrderReceipt) => void;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'success' | 'error' | 'info') => void;
  dismissToast: () => void;
  isSizeGuideOpen: boolean;
  sizeGuideCategory?: ProductCategory;
  openSizeGuide: (category?: ProductCategory) => void;
  closeSizeGuide: () => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isAccountOpen: boolean;
  setIsAccountOpen: (open: boolean) => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = 'ics_shopping_bag_v1';
const ORDERS_STORAGE_KEY = 'ics_orders_v1';
const WISHLIST_STORAGE_KEY = 'ics_wishlist_v1';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [products, setProducts] = useState<Product[]>(STORE_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [recentOrders, setRecentOrders] = useState<OrderReceipt[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OrderReceipt[]) : [];
    } catch {
      return [];
    }
  });
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>(
    ProductCategory.ALL
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAllProducts, setShowAllProducts] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<StorePage>(() => {
    if (typeof window === 'undefined') return 'home';
    return getPageFromPath(window.location.pathname);
  });
  const [activeProductSlug, setActiveProductSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return getProductSlugFromPath(window.location.pathname);
  });
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState<boolean>(false);
  const [sizeGuideCategory, setSizeGuideCategory] = useState<
    ProductCategory | undefined
  >(undefined);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isAccountOpen, setIsAccountOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const isAdmin = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  useEffect(() => {
    const handlePopState = () => {
      const nextPath = window.location.pathname;
      setCurrentPage(getPageFromPath(nextPath));
      setActiveProductSlug(getProductSlugFromPath(nextPath));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const openProductPage = useCallback((product: Product) => {
    const targetPath = `/product/${encodeURIComponent(product.slug)}`;
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState({ page: 'product', slug: product.slug }, '', targetPath);
    }
    setActiveProduct(null);
    setActiveProductSlug(product.slug);
    setCurrentPage('product');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const navigateTo = useCallback(
    (page: StorePage, options?: NavigateOptions) => {
      if (page === 'product') {
        const slug = options?.productSlug;
        if (!slug) {
          setCurrentPage('shop');
          if (typeof window !== 'undefined' && window.location.pathname !== '/shop') {
            window.history.pushState({ page: 'shop' }, '', '/shop');
          }
          return;
        }
        const targetPath = `/product/${encodeURIComponent(slug)}`;
        if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
          window.history.pushState({ page: 'product', slug }, '', targetPath);
        }
        setActiveProductSlug(slug);
        setCurrentPage('product');
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      const targetPath = PAGE_PATHS[page];
      if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
        window.history.pushState({ page }, '', targetPath);
      }

      setActiveProductSlug(null);

      if (page === 'shop') {
        if (options?.category !== undefined) {
          setSelectedCategory(options.category);
        }
        setShowAllProducts(true);
        setCurrentPage('shop');
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      setCurrentPage(page);
      if (typeof window !== 'undefined') {
        if (page === 'home' && options?.sectionId && options.sectionId !== 'home') {
          window.requestAnimationFrame(() => {
            window.setTimeout(() => {
              const el = document.getElementById(options.sectionId!);
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }, 40);
          });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    },
    []
  );

  const openSizeGuide = useCallback((category?: ProductCategory) => {
    setSizeGuideCategory(category);
    setIsSizeGuideOpen(true);
  }, []);

  const closeSizeGuide = useCallback(() => {
    setIsSizeGuideOpen(false);
  }, []);

  const showToast = useCallback(
    (text: string, tone: 'success' | 'error' | 'info' = 'success') => {
      setToast({ id: Date.now(), text, tone });
    },
    []
  );

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Network online/offline awareness & API bootstrap
  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      showToast('Connection restored.', 'info');
    };
    const handleOffline = () => {
      setIsOffline(true);
      showToast('You are offline. Browsing cached catalog.', 'error');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (navigator.onLine) {
      storeApi.ensureSessionToken().catch(() => {
        // Silent retry on next authenticated call
      });
      storeApi
        .fetchProducts()
        .then((remoteProducts) => {
          if (remoteProducts.length > 0) {
            setProducts(remoteProducts);
          }
        })
        .catch(() => {
          // Retain local catalog fallback when offline
        });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [showToast]);

  // Firebase Auth listener & cloud sync for wishlist + orders
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) return;

      try {
        await ensureUserProfile(firebaseUser);
        const [cloudWishlist, cloudOrders] = await Promise.all([
          loadUserWishlist(firebaseUser.uid),
          listOrdersFromFirestore(
            firebaseUser.uid,
            firebaseUser.email === ADMIN_EMAIL && firebaseUser.emailVerified
          ),
        ]);

        setWishlistIds((prevLocal) => {
          const merged = Array.from(new Set([...cloudWishlist, ...prevLocal]));
          const toPush = prevLocal.filter((id) => !cloudWishlist.includes(id));
          if (firebaseUser.emailVerified && toPush.length > 0) {
            toPush.forEach((productId) => {
              void saveWishlistItem(firebaseUser.uid, productId).catch(() => {});
            });
          }
          return merged;
        });

        if (cloudOrders.length > 0) {
          setRecentOrders((prevLocal) => {
            const byId = new Map<string, OrderReceipt>();
            cloudOrders.forEach((o) => byId.set(o.orderNumber, o));
            prevLocal.forEach((o) => {
              if (!byId.has(o.orderNumber)) byId.set(o.orderNumber, o);
            });
            return Array.from(byId.values()).slice(0, 15);
          });
        }
      } catch {
        // Keep local cache available if cloud sync hits a transient error
      }
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google.', 'success');
    } catch (err) {
      const msg =
        err instanceof Error && err.message.includes('popup-closed')
          ? 'Sign-in popup was closed.'
          : 'Unable to sign in right now. Please try again.';
      showToast(msg, 'error');
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    try {
      await signOut(auth);
      setIsAccountOpen(false);
      showToast('Signed out.', 'info');
    } catch {
      showToast('Unable to sign out right now.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota issues
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        ORDERS_STORAGE_KEY,
        JSON.stringify(recentOrders)
      );
    } catch {
      // Ignore quota issues
    }
  }, [recentOrders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        WISHLIST_STORAGE_KEY,
        JSON.stringify(wishlistIds)
      );
    } catch {
      // Ignore quota issues
    }
  }, [wishlistIds]);

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    (product: Product) => {
      const exists = wishlistIds.includes(product.id);
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== product.id) : [product.id, ...prev]
      );
      if (user && user.emailVerified) {
        const sync = exists
          ? removeWishlistItem(user.uid, product.id)
          : saveWishlistItem(user.uid, product.id);
        void sync.catch(() => {
          showToast('Saved locally. Cloud sync will retry later.', 'info');
        });
      }
      showToast(
        exists
          ? `Removed ${product.name} from your wishlist.`
          : `Saved ${product.name} to your wishlist.`,
        exists ? 'info' : 'success'
      );
    },
    [wishlistIds, showToast, user]
  );

  const clearWishlist = useCallback(() => {
    if (user && user.emailVerified) {
      wishlistIds.forEach((productId) => {
        void removeWishlistItem(user.uid, productId).catch(() => {});
      });
    }
    setWishlistIds([]);
    showToast('Wishlist cleared.', 'info');
  }, [showToast, user, wishlistIds]);

  const addToCart = useCallback(
    (product: Product, quantity = 1, size?: string, color?: string) => {
      const safeQty = Math.max(1, Math.min(20, Math.floor(quantity)));
      const chosenSize = size || product.sizes[0];
      const chosenColor = color || product.colors[0].name;

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.product.id === product.id &&
            item.size === chosenSize &&
            item.color === chosenColor
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: Math.min(20, updated[idx].quantity + safeQty),
          };
          return updated;
        }
        return [
          ...prev,
          { product, size: chosenSize, color: chosenColor, quantity: safeQty },
        ];
      });
      showToast(`Added ${product.name} (${chosenSize}) to your bag.`);
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (productId: string, size: string, color: string, quantity: number) => {
      if (!Number.isInteger(quantity) || quantity < 1) {
        setCart((prev) =>
          prev.filter(
            (item) =>
              !(
                item.product.id === productId &&
                item.size === size &&
                item.color === color
              )
          )
        );
        return;
      }
      const clamped = Math.min(20, quantity);
      setCart((prev) =>
        prev.map((item) =>
          item.product.id === productId &&
          item.size === size &&
          item.color === color
            ? { ...item, quantity: clamped }
            : item
        )
      );
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: string, size: string, color: string) => {
      setCart((prev) =>
        prev.filter(
          (item) =>
            !(
              item.product.id === productId &&
              item.size === size &&
              item.color === color
            )
        )
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode(null);
    setDiscountPercent(0);
  }, []);

  const applyPromoCode = useCallback(
    async (code: string): Promise<boolean> => {
      try {
        const res = await storeApi.validatePromoCode(code);
        setPromoCode(res.code);
        setDiscountPercent(res.discountPercent);
        showToast(res.message, 'success');
        return true;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to apply promo code.';
        showToast(message, 'error');
        return false;
      }
    },
    [showToast]
  );

  const removePromoCode = useCallback(() => {
    setPromoCode(null);
    setDiscountPercent(0);
  }, []);

  const recordOrder = useCallback((receipt: OrderReceipt) => {
    setRecentOrders((prev) => [receipt, ...prev.slice(0, 9)]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () =>
      Math.round(
        cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0) *
          100
      ) / 100,
    [cart]
  );

  const discountAmount = useMemo(
    () => Math.round(subtotal * (discountPercent / 100) * 100) / 100,
    [subtotal, discountPercent]
  );

  const shippingFee = useMemo(() => {
    if (cart.length === 0) return 0;
    const afterDiscount = Math.max(0, subtotal - discountAmount);
    return afterDiscount >= 50 ? 0 : 7.99;
  }, [cart.length, subtotal, discountAmount]);

  const total = useMemo(
    () =>
      Math.round(
        (Math.max(0, subtotal - discountAmount) + shippingFee) * 100
      ) / 100,
    [subtotal, discountAmount, shippingFee]
  );

  const wishlistProducts = useMemo(
    () =>
      wishlistIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [wishlistIds, products]
  );

  const wishlistCount = wishlistProducts.length;

  const value: StoreContextValue = {
    currentPage,
    activeProductSlug,
    openProductPage,
    navigateTo,
    products,
    cart,
    cartCount,
    subtotal,
    promoCode,
    discountPercent,
    discountAmount,
    shippingFee,
    total,
    isOffline,
    isCartOpen,
    setIsCartOpen,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    showAllProducts,
    setShowAllProducts,
    activeProduct,
    setActiveProduct,
    wishlistIds,
    wishlistProducts,
    wishlistCount,
    isWishlistOpen,
    setIsWishlistOpen,
    isWishlisted,
    toggleWishlist,
    clearWishlist,
    recentOrders,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyPromoCode,
    removePromoCode,
    recordOrder,
    toast,
    showToast,
    dismissToast,
    isSizeGuideOpen,
    sizeGuideCategory,
    openSizeGuide,
    closeSizeGuide,
    user,
    authReady,
    isAdmin,
    isAccountOpen,
    setIsAccountOpen,
    signInWithGoogle,
    signOutUser,
  };

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
