import React, { useState, useEffect, useContext, createContext, useMemo, useCallback } from 'react';
import {
  ShoppingCart,
  Search,
  Sun,
  Moon,
  Heart,
  Star,
  User,
  LogOut,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Menu,
  X,
  CreditCard,
  Truck,
  ShieldCheck,
  RefreshCw,
  ShoppingBag,
  ChevronRight
} from 'lucide-react';

// ============================================================================
// 1. FALLBACK DATASET (Used if FakeStoreAPI is unreachable)
// ============================================================================
const FALLBACK_PRODUCTS = [
  {
    id: 1,
    title: "Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops",
    price: 109.95,
    description: "Your perfect pack for everyday use and walks in the forest. Stash your laptop (up to 15 inches) in the padded sleeve, your everyday essentials, and stay organized.",
    category: "men's clothing",
    image: "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg",
    rating: { rate: 3.9, count: 120 }
  },
  {
    id: 2,
    title: "Mens Casual Premium Slim Fit T-Shirts",
    price: 22.3,
    description: "Slim-fitting style, contrast raglan long sleeve, three-button henley placket, light weight & soft fabric for breathable and comfortable wearing.",
    category: "men's clothing",
    image: "https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_.jpg",
    rating: { rate: 4.1, count: 259 }
  },
  {
    id: 3,
    title: "Mens Cotton Jacket",
    price: 55.99,
    description: "Great outerwear jackets for Spring/Autumn/Winter, suitable for many occasions, such as working, hiking, camping, mountain/rock climbing, cycling, traveling or other outdoors.",
    category: "men's clothing",
    image: "https://fakestoreapi.com/img/71li-ujtlUL._AC_UX679_.jpg",
    rating: { rate: 4.7, count: 500 }
  },
  {
    id: 4,
    title: "John Hardy Women's Legends Naga Gold & Silver Dragon Station Chain Bracelet",
    price: 695,
    description: "From our Legends Collection, the Naga was inspired by the mythical water dragon that protects the ocean's pearl. Wear facing inward to be bestowed with love and abundance.",
    category: "jewelery",
    image: "https://fakestoreapi.com/img/71pWzhdJNwL._AC_UL640_QL65_ML3_.jpg",
    rating: { rate: 4.6, count: 400 }
  },
  {
    id: 5,
    title: "Solid Gold Petite Micropave Ring",
    price: 168,
    description: "Satisfaction Guaranteed. Return or exchange any order within 30 days. Designed and sold by Hafeez Center in the United States.",
    category: "jewelery",
    image: "https://fakestoreapi.com/img/61sbMiUnoGL._AC_UL640_QL65_ML3_.jpg",
    rating: { rate: 3.9, count: 70 }
  },
  {
    id: 6,
    title: "WD 2TB Elements Portable External Hard Drive - USB 3.0",
    price: 64,
    description: "USB 3.0 and USB 2.0 Compatibility. Fast data transfers. Improve PC Performance. High Capacity; Compatibility Formatted NTFS for Windows 10, Windows 8.1, Windows 7.",
    category: "electronics",
    image: "https://fakestoreapi.com/img/61IBBVJvSDL._AC_SY879_.jpg",
    rating: { rate: 3.3, count: 203 }
  },
  {
    id: 7,
    title: "Samsung 49-Inch CHG90 144Hz Curved Gaming Monitor",
    price: 999.99,
    description: "49 inch super ultrawide 32:9 curved gaming monitor with dual 27 inch screen side by side. Quantum dot (QLED) technology, HDR support and factory calibration.",
    category: "electronics",
    image: "https://fakestoreapi.com/img/81Zt42ioCgL._AC_SX679_.jpg",
    rating: { rate: 4.8, count: 140 }
  },
  {
    id: 8,
    title: "BIYLACLESEN Women's 3-in-1 Snowboard Jacket Winter Coats",
    price: 56.99,
    description: "Note: The Jackets is US standard size. Material: 100% Polyester; Detachable Liner Fabric: Warm Fleece. Detachable Functional Liner: Skin Friendly, Lightweigt and Warm.",
    category: "women's clothing",
    image: "https://fakestoreapi.com/img/51Y5NI-I5jL._AC_UX679_.jpg",
    rating: { rate: 4.4, count: 235 }
  },
  {
    id: 9,
    title: "Rain Jacket Women Windbreaker Striped Climbing Raincoats",
    price: 39.99,
    description: "Lightweight perfet for trip or casual wear—Long sleeve with hooded, adjustable drawstring waist design. Button and zipper front closure raincoat.",
    category: "women's clothing",
    image: "https://fakestoreapi.com/img/71HblAHs5xL._AC_UY879_-2.jpg",
    rating: { rate: 3.8, count: 679 }
  }
];

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'electronics', label: 'Electronics' },
  { id: 'jewelery', label: 'Jewelery' },
  { id: "men's clothing", label: "Men's Clothing" },
  { id: "women's clothing", label: "Women's Clothing" }
];

// Helper to safely read from localStorage
const getStored = (key, fallback) => {
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
};

// ============================================================================
// 2. CONTEXTS: Theme, Toast, Auth, Cart
// ============================================================================

const ThemeContext = createContext();
const ToastContext = createContext();
const AuthContext = createContext();
const CartContext = createContext();

function ThemeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => getStored('shopsphere_theme', false));

  useEffect(() => {
    try {
      window.localStorage.setItem('shopsphere_theme', JSON.stringify(darkMode));
    } catch {}
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => setDarkMode((prev) => !prev), []);

  return (
    <ThemeContext.Provider value={{ darkMode, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white transition-all duration-300 animate-bounce-in ${
              toast.type === 'error'
                ? 'bg-rose-600'
                : toast.type === 'info'
                ? 'bg-indigo-600'
                : 'bg-emerald-600'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStored('shopsphere_user', null));
  const [usersDb, setUsersDb] = useState(() => getStored('shopsphere_users_db', []));
  const { addToast } = useContext(ToastContext);

  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem('shopsphere_user', JSON.stringify(user));
      } else {
        window.localStorage.removeItem('shopsphere_user');
      }
    } catch {}
  }, [user]);

  useEffect(() => {
    try {
      window.localStorage.setItem('shopsphere_users_db', JSON.stringify(usersDb));
    } catch {}
  }, [usersDb]);

  const register = useCallback(
    (name, email, password) => {
      const normalized = email.trim().toLowerCase();
      if (usersDb.some((u) => u.email === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const newUser = { id: Date.now(), name: name.trim(), email: normalized, password };
      setUsersDb((prev) => [...prev, newUser]);
      setUser({ id: newUser.id, name: newUser.name, email: newUser.email });
      addToast(`Welcome to ShopSphere, ${newUser.name}!`, 'success');
      return { ok: true };
    },
    [usersDb, addToast]
  );

  const login = useCallback(
    (email, password) => {
      const normalized = email.trim().toLowerCase();
      const found = usersDb.find((u) => u.email === normalized && u.password === password);
      if (!found) {
        return { ok: false, error: 'Invalid email or password.' };
      }
      setUser({ id: found.id, name: found.name, email: found.email });
      addToast(`Welcome back, ${found.name}!`, 'success');
      return { ok: true };
    },
    [usersDb, addToast]
  );

  const logout = useCallback(() => {
    setUser(null);
    addToast('You have been logged out.', 'info');
  }, [addToast]);

  return (
    <AuthContext.Provider value={{ user, register, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

function CartProvider({ children }) {
  const [cart, setCart] = useState(() => getStored('shopsphere_cart', []));
  const [wishlist, setWishlist] = useState(() => getStored('shopsphere_wishlist', []));
  const { addToast } = useContext(ToastContext);

  useEffect(() => {
    try {
      window.localStorage.setItem('shopsphere_cart', JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem('shopsphere_wishlist', JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  const addToCart = useCallback(
    (product, quantity = 1) => {
      setCart((prev) => {
        const existing = prev.find((item) => item.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
          );
        }
        return [
          ...prev,
          {
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            category: product.category,
            quantity
          }
        ];
      });
      addToast(`Added "${product.title.slice(0, 26)}..." to cart`, 'success');
    },
    [addToast]
  );

  const updateQuantity = useCallback((id, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback(
    (id) => {
      setCart((prev) => prev.filter((item) => item.id !== id));
      addToast('Item removed from cart', 'info');
    },
    [addToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (product) => {
      setWishlist((prev) => {
        const exists = prev.some((id) => id === product.id);
        if (exists) {
          addToast('Removed from wishlist', 'info');
          return prev.filter((id) => id !== product.id);
        }
        addToast('Saved to wishlist', 'success');
        return [...prev, product.id];
      });
    },
    [addToast]
  );

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal === 0 || subtotal >= 50 ? 0 : 7.99;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    return { subtotal, shipping, tax, total, itemCount };
  }, [cart]);

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        totals
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ============================================================================
// 3. UI COMPONENTS
// ============================================================================

function RatingStars({ rate = 0, count }) {
  const full = Math.round(rate);
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            className={`w-3.5 h-3.5 ${
              n <= full ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'
            }`}
          />
        ))}
      </div>
      {count !== undefined && (
        <span className="text-xs text-slate-500 dark:text-slate-400">({count})</span>
      )}
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex flex-col gap-4 animate-pulse">
      <div className="aspect-square w-full bg-slate-200 dark:bg-slate-700 rounded-xl" />
      <div className="h-3 w-20 bg-slate-200 dark:bg-slate-700 rounded" />
      <div className="h-4 w-full bg-slate-200 dark:bg-slate-700 rounded" />
      <div className="h-4 w-2/3 bg-slate-200 dark:bg-slate-700 rounded" />
      <div className="mt-auto flex items-center justify-between pt-2">
        <div className="h-6 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
        <div className="h-9 w-28 bg-slate-200 dark:bg-slate-700 rounded-xl" />
      </div>
    </div>
  );
}

function ProductCard({ product, onOpenDetail }) {
  const { addToCart, toggleWishlist, wishlist } = useContext(CartContext);
  const [isAdding, setIsAdding] = useState(false);
  const isWishlisted = wishlist.includes(product.id);

  const handleAdd = (e) => {
    e.stopPropagation();
    setIsAdding(true);
    addToCart(product, 1);
    setTimeout(() => setIsAdding(false), 500);
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <article
      onClick={() => onOpenDetail(product)}
      className="group cursor-pointer bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden"
    >
      <div className="relative aspect-square bg-white p-6 flex items-center justify-center overflow-hidden">
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-slate-900/80 text-white backdrop-blur-sm">
          {product.category}
        </span>
        <button
          type="button"
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 dark:bg-slate-900/80 shadow-sm hover:scale-110 transition-transform"
        >
          <Heart
            className={`w-4 h-4 ${
              isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-400 hover:text-rose-500'
            }`}
          />
        </button>
      </div>

      <div className="p-4 flex flex-col flex-1 gap-2">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {product.title}
        </h3>
        <RatingStars rate={product.rating?.rate} count={product.rating?.count} />

        <div className="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-700/60">
          <span className="text-lg font-bold text-slate-900 dark:text-white">
            ${product.price.toFixed(2)}
          </span>
          <button
            type="button"
            onClick={handleAdd}
            disabled={isAdding}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold text-white transition-all flex items-center gap-1.5 ${
              isAdding
                ? 'bg-emerald-600 scale-95'
                : 'bg-indigo-600 hover:bg-indigo-700 active:scale-95 shadow-sm'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            {isAdding ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}

function Navbar({
  view,
  setView,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  onOpenAuth
}) {
  const { darkMode, toggleDarkMode } = useContext(ThemeContext);
  const { totals, wishlist } = useContext(CartContext);
  const { user, logout } = useContext(AuthContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleCategoryClick = (catId) => {
    setSelectedCategory(catId);
    setView('home');
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <button
            type="button"
            onClick={() => {
              setView('home');
              setSelectedCategory('all');
            }}
            className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white shrink-0"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md">
              <ShoppingBag className="w-5 h-5" />
            </span>
            <span>
              Shop<span className="text-indigo-600 dark:text-indigo-400">Sphere</span>
            </span>
          </button>

          {/* Search bar (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (view !== 'home') setView('home');
              }}
              placeholder="Search products, categories..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none transition-all"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => setView('wishlist')}
              aria-label="Wishlist"
              className="relative p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setView('cart')}
              aria-label="Shopping cart"
              className="relative p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {totals.itemCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {totals.itemCount}
                </span>
              )}
            </button>

            {/* Auth Button / Profile Dropdown */}
            <div className="relative">
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => setProfileOpen((p) => !p)}
                    className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-medium text-slate-900 dark:text-white transition-colors"
                  >
                    <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center justify-center uppercase">
                      {user.name.charAt(0)}
                    </span>
                    <span className="hidden sm:inline max-w-[90px] truncate">{user.name}</span>
                  </button>
                  {profileOpen && (
                    <div
                      onMouseLeave={() => setProfileOpen(false)}
                      className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-2 z-50"
                    >
                      <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {user.email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          logout();
                        }}
                        className="w-full mt-1 flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign In</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Category Quick Links */}
        <nav className="hidden md:flex items-center gap-6 py-2 text-xs font-medium border-t border-slate-100 dark:border-slate-800/80">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryClick(cat.id)}
              className={`transition-colors ${
                view === 'home' && selectedCategory === cat.id
                  ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </nav>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden py-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (view !== 'home') setView('home');
                }}
                placeholder="Search products..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                    selectedCategory === cat.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

function HeroBanner({ onShopNow }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white p-8 sm:p-12 shadow-xl mb-10">
      <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-16 -bottom-16 w-72 h-72 rounded-full bg-indigo-900/30 blur-3xl pointer-events-none" />
      <div className="relative z-10 max-w-2xl">
        <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold tracking-wider uppercase mb-4">
          Week 8 Capstone • Season Collection
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-4">
          Discover Everyday Essentials, Elevated.
        </h1>
        <p className="text-indigo-100 text-sm sm:text-base mb-7 leading-relaxed">
          Explore curated electronics, jewelry, and fashion powered by FakeStoreAPI. Enjoy free
          shipping on orders over $50 and a seamless checkout experience.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onShopNow}
            className="px-6 py-3 rounded-xl bg-white text-indigo-700 font-bold text-sm hover:bg-indigo-50 transition-colors shadow-lg flex items-center gap-2"
          >
            Shop Now
            <ChevronRight className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-4 px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm text-xs font-medium">
            <span className="flex items-center gap-1.5">
              <Truck className="w-4 h-4" /> Free Shipping $50+
            </span>
            <span className="hidden sm:flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Secure Checkout
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductDetail({ product, onBack }) {
  const { addToCart, toggleWishlist, wishlist } = useContext(CartContext);
  const [qty, setQty] = useState(1);
  const isWishlisted = wishlist.includes(product.id);

  return (
    <div className="max-w-5xl mx-auto">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Products
      </button>

      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <div className="bg-white p-10 flex items-center justify-center min-h-[340px]">
          <img
            src={product.image}
            alt={product.title}
            className="max-h-80 object-contain"
          />
        </div>

        <div className="p-6 sm:p-10 flex flex-col">
          <span className="inline-block w-fit px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-3">
            {product.category}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight mb-3">
            {product.title}
          </h2>
          <div className="mb-5">
            <RatingStars rate={product.rating?.rate} count={product.rating?.count} />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 dark:text-white mb-5">
            ${product.price.toFixed(2)}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
            {product.description}
          </p>

          <div className="mt-auto space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-3 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-semibold text-slate-900 dark:text-white">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="p-3 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => addToCart(product, qty)}
                className="flex-1 py-3 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Cart
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label="Toggle wishlist"
                className="p-3 rounded-xl border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-500'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CartView({ onContinue, onCheckout }) {
  const { cart, updateQuantity, removeFromCart, totals } = useContext(CartContext);
  const { isAuthenticated } = useContext(AuthContext);

  if (cart.length === 0) {
    return (
      <div className="max-w-lg mx-auto text-center py-20 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-8">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
          <ShoppingCart className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Your cart is empty</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Looks like you haven’t added anything to your cart yet.
        </p>
        <button
          type="button"
          onClick={onContinue}
          className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors"
        >
          Explore Products
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-2 space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Shopping Cart ({totals.itemCount} items)
        </h2>
        {cart.map((item) => (
          <div
            key={item.id}
            className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex flex-col sm:flex-row items-center gap-4"
          >
            <div className="w-24 h-24 rounded-xl bg-white p-2 flex items-center justify-center shrink-0">
              <img src={item.image} alt={item.title} className="max-h-full max-w-full object-contain" />
            </div>
            <div className="flex-1 min-w-0 text-center sm:text-left">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 capitalize mt-1">
                {item.category}
              </p>
              <p className="text-base font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                ${item.price.toFixed(2)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-slate-200 dark:border-slate-600 rounded-xl">
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, -1)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-semibold text-slate-900 dark:text-white">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, 1)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => removeFromCart(item.id)}
                aria-label="Remove item"
                className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Card */}
      <aside className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-4 sticky top-28">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Order Summary</h3>
        <div className="space-y-2.5 text-sm">
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>Subtotal</span>
            <span className="font-medium">${totals.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>Estimated Shipping</span>
            <span className="font-medium text-emerald-600 dark:text-emerald-400">
              {totals.shipping === 0 ? 'Free' : `$${totals.shipping.toFixed(2)}`}
            </span>
          </div>
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>Tax (8%)</span>
            <span className="font-medium">${totals.tax.toFixed(2)}</span>
          </div>
          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-between text-base font-extrabold text-slate-900 dark:text-white">
            <span>Total</span>
            <span>${totals.total.toFixed(2)}</span>
          </div>
        </div>
        {totals.subtotal < 50 && (
          <p className="text-xs text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 p-3 rounded-xl">
            Add <strong>${(50 - totals.subtotal).toFixed(2)}</strong> more for free shipping!
          </p>
        )}
        <button
          type="button"
          onClick={onCheckout}
          className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md transition-colors"
        >
          {isAuthenticated ? 'Proceed to Checkout' : 'Sign In to Checkout'}
        </button>
        <button
          type="button"
          onClick={onContinue}
          className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          Continue Shopping
        </button>
      </aside>
    </div>
  );
}

function AuthModal({ isOpen, onClose, onSuccess }) {
  const { login, register } = useContext(AuthContext);
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    const res = mode === 'login' ? login(email, password) : register(name, email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setName('');
    setEmail('');
    setPassword('');
    onClose();
    if (onSuccess) onSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 max-w-md w-full p-6 sm:p-8 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
          {mode === 'login' ? 'Welcome back' : 'Create account'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          {mode === 'login'
            ? 'Sign in to access checkout and saved orders.'
            : 'Join ShopSphere for faster checkout.'}
        </p>

        <div className="flex rounded-xl bg-slate-100 dark:bg-slate-700 p-1 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${
              mode === 'login'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-300'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${
              mode === 'register'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-300'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md transition-colors"
          >
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}

function CheckoutView({ onBackToHome }) {
  const { user } = useContext(AuthContext);
  const { cart, totals, clearCart } = useContext(CartContext);
  const { addToast } = useContext(ToastContext);

  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    address: '',
    city: '',
    zip: '',
    cardName: user?.name || '',
    cardNumber: '',
    expiry: '',
    cvv: ''
  });
  const [errors, setErrors] = useState({});
  const [order, setOrder] = useState(null);

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Required';
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (form.address.trim().length < 5) e.address = 'Enter full street address';
    if (!form.city.trim()) e.city = 'Required';
    if (!/^\d{4,10}$/.test(form.zip.trim())) e.zip = 'Valid zip code required';
    if (!form.cardName.trim()) e.cardName = 'Required';
    if (form.cardNumber.replace(/\s/g, '').length < 12) e.cardNumber = 'Enter valid card number';
    if (!/^\d{2}\/\d{2}$/.test(form.expiry.trim())) e.expiry = 'Use MM/YY';
    if (!/^\d{3,4}$/.test(form.cvv.trim())) e.cvv = '3-4 digits';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const orderId = `SHP-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrder({ id: orderId, items: [...cart], totals: { ...totals }, shipping: form });
    clearCart();
    addToast(`Order ${orderId} placed successfully!`, 'success');
  };

  if (order) {
    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-8 sm:p-10 text-center shadow-lg">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
          Order Confirmed!
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Thank you, <strong>{order.shipping.fullName}</strong>. Your order{' '}
          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
            {order.id}
          </span>{' '}
          is being prepared.
        </p>
        <div className="text-left bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-5 mb-6 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Items Ordered</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {order.totals.itemCount}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Ship To</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {order.shipping.city}, {order.shipping.zip}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-base font-bold">
            <span>Total Paid</span>
            <span className="text-emerald-600 dark:text-emerald-400">
              ${order.totals.total.toFixed(2)}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onBackToHome}
          className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors"
        >
          Back to Store
        </button>
      </div>
    );
  }

  const inputClass = (field) =>
    `w-full px-4 py-2.5 rounded-xl border bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none transition-colors ${
      errors[field]
        ? 'border-rose-500'
        : 'border-slate-300 dark:border-slate-600 focus:border-indigo-500'
    }`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 space-y-8"
      >
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Truck className="w-5 h-5 text-indigo-600" />
            Shipping Address
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className={inputClass('fullName')}
              />
              {errors.fullName && <p className="text-xs text-rose-500 mt-1">{errors.fullName}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputClass('email')}
              />
              {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Street Address
              </label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="123 Main Street, Apt 4B"
                className={inputClass('address')}
              />
              {errors.address && <p className="text-xs text-rose-500 mt-1">{errors.address}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                City
              </label>
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className={inputClass('city')}
              />
              {errors.city && <p className="text-xs text-rose-500 mt-1">{errors.city}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Zip Code
              </label>
              <input
                value={form.zip}
                onChange={(e) => setForm({ ...form, zip: e.target.value })}
                placeholder="500001"
                className={inputClass('zip')}
              />
              {errors.zip && <p className="text-xs text-rose-500 mt-1">{errors.zip}</p>}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-indigo-600" />
            Payment Method (Simulation)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Cardholder Name
              </label>
              <input
                value={form.cardName}
                onChange={(e) => setForm({ ...form, cardName: e.target.value })}
                className={inputClass('cardName')}
              />
              {errors.cardName && <p className="text-xs text-rose-500 mt-1">{errors.cardName}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Card Number
              </label>
              <input
                value={form.cardNumber}
                onChange={(e) => setForm({ ...form, cardNumber: e.target.value })}
                placeholder="4242 4242 4242 4242"
                className={inputClass('cardNumber')}
              />
              {errors.cardNumber && (
                <p className="text-xs text-rose-500 mt-1">{errors.cardNumber}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Expiry (MM/YY)
              </label>
              <input
                value={form.expiry}
                onChange={(e) => setForm({ ...form, expiry: e.target.value })}
                placeholder="08/28"
                className={inputClass('expiry')}
              />
              {errors.expiry && <p className="text-xs text-rose-500 mt-1">{errors.expiry}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                CVV
              </label>
              <input
                value={form.cvv}
                onChange={(e) => setForm({ ...form, cvv: e.target.value })}
                placeholder="123"
                className={inputClass('cvv')}
              />
              {errors.cvv && <p className="text-xs text-rose-500 mt-1">{errors.cvv}</p>}
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg transition-colors"
        >
          Place Order • ${totals.total.toFixed(2)}
        </button>
      </form>

      <aside className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-4 sticky top-28">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Order Summary</h3>
        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
          {cart.map((item) => (
            <div key={item.id} className="flex items-center gap-3 text-xs">
              <img
                src={item.image}
                alt={item.title}
                className="w-10 h-10 object-contain bg-white rounded-lg p-1 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 dark:text-white truncate">{item.title}</p>
                <p className="text-slate-500">Qty: {item.quantity}</p>
              </div>
              <span className="font-semibold text-slate-900 dark:text-white">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
        <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span>${totals.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Shipping</span>
            <span>{totals.shipping === 0 ? 'Free' : `$${totals.shipping.toFixed(2)}`}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Tax (8%)</span>
            <span>${totals.tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 font-extrabold text-base text-slate-900 dark:text-white">
            <span>Total</span>
            <span>${totals.total.toFixed(2)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}

// ============================================================================
// 4. MAIN APPLICATION
// ============================================================================

function Storefront() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);

  const [view, setView] = useState('home'); // 'home' | 'detail' | 'cart' | 'checkout' | 'wishlist'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const { isAuthenticated } = useContext(AuthContext);
  const { wishlist } = useContext(CartContext);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    setUsingFallback(false);
    try {
      const res = await fetch('https://fakestoreapi.com/products');
      if (!res.ok) throw new Error('API request failed');
      const data = await res.json();
      setProducts(data);
    } catch {
      setError('Could not reach FakeStoreAPI. Showing curated fallback catalog.');
      setUsingFallback(true);
      setProducts(FALLBACK_PRODUCTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (view === 'wishlist') {
      list = list.filter((p) => wishlist.includes(p.id));
    } else if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      );
    }
    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
        break;
      default:
        break;
    }
    return list;
  }, [products, view, wishlist, selectedCategory, searchQuery, sortBy]);

  const handleOpenDetail = (product) => {
    setSelectedProduct(product);
    setView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      setAuthModalOpen(true);
      return;
    }
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar
        view={view}
        setView={setView}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-sm">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
              {usingFallback && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-200/70 dark:bg-amber-800/50 font-semibold">
                  Offline Mode
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={fetchProducts}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        )}

        {(view === 'home' || view === 'wishlist') && (
          <>
            {view === 'home' && (
              <HeroBanner
                onShopNow={() => {
                  const el = document.getElementById('catalog');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
              />
            )}

            <section id="catalog" className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {view === 'wishlist' ? 'Your Wishlist' : 'Featured Products'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Showing {filteredProducts.length} items
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                  </select>
                </div>
              </div>

              {view === 'home' && (
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                        selectedCategory === cat.id
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              )}

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <ProductSkeleton key={n} />
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700">
                  <p className="text-slate-500 dark:text-slate-400 text-sm">
                    {view === 'wishlist'
                      ? 'No saved items yet. Click the heart icon on any product to save it.'
                      : 'No products match your search or filter.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOpenDetail={handleOpenDetail}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {view === 'detail' && selectedProduct && (
          <ProductDetail product={selectedProduct} onBack={() => setView('home')} />
        )}

        {view === 'cart' && (
          <CartView
            onContinue={() => setView('home')}
            onCheckout={handleProceedToCheckout}
          />
        )}

        {view === 'checkout' && <CheckoutView onBackToHome={() => setView('home')} />}
      </main>

      <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            ShopSphere • Week 8 Frontend Capstone Project
          </p>
          <p>Built with React, Context API, Tailwind CSS &amp; FakeStoreAPI</p>
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={() => {
          if (view === 'cart') setView('checkout');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <Storefront />
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}