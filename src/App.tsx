import { useEffect, useMemo, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import './App.css';
import AnnouncementBar from './components/AnnouncementBar';
import Header from './components/Header';
import Footer from './components/Footer';
import CollectionPage from './pages/CollectionPage';
import ProfilePage from './pages/ProfilePage';
import CartPage from './pages/CartPage';
import LoginPage from './pages/LoginPage';
import LogoutPage from './pages/LogoutPage';
import AdminPage from './pages/AdminPage';
import { FREE_GIFT_WRAP_THRESHOLD, STANDARD_SHIPPING_FEE } from './data/storeDefaults';
import * as api from './api';
import type { Product } from './types/Product';
import type { CartItem, Order, SavedAddress, ShippingSettings, UserProfile } from './types/Store';

const CART_STORAGE_KEY = 'serein_cart_items';
const PROFILE_STORAGE_KEY = 'serein_profile';
const AUTH_STORAGE_KEY = 'serein_user_id';
const ADMIN_STORAGE_KEY = 'serein_admin';
const TOKEN_STORAGE_KEY = 'serein_token';
const EMPTY_PROFILE: UserProfile = { name: '', email: '', phone: '' };

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed.filter(item => item.product.variantId) : [];
  } catch {
    return [];
  }
}

function loadInitialProfile(): UserProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return EMPTY_PROFILE;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return {
      name: parsed.name?.trim() || '',
      email: parsed.email?.trim() || '',
      phone: parsed.phone?.trim() || '',
    };
  } catch {
    return EMPTY_PROFILE;
  }
}

function loadInitialUserId(): number | null {
  try {
    return Number(window.localStorage.getItem(AUTH_STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

function loadInitialIsAdmin(): boolean {
  try {
    return window.localStorage.getItem(ADMIN_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadInitialToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [profile, setProfile] = useState<UserProfile>(loadInitialProfile);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [userId, setUserId] = useState<number | null>(loadInitialUserId);
  const [isAdmin, setIsAdmin] = useState<boolean>(loadInitialIsAdmin);
  const [authToken, setAuthToken] = useState<string | null>(loadInitialToken);
  const [lastUserName, setLastUserName] = useState('');
  const [shippingSettings, setShippingSettings] = useState<ShippingSettings>({
    shippingFee: STANDARD_SHIPPING_FEE,
    freeShippingMin: FREE_GIFT_WRAP_THRESHOLD,
    giftWrapEnabled: true,
    giftWrapFee: 0,
  });
  const isSignedIn = userId !== null;

  const isAuthScreen =
    location.pathname === '/login' || location.pathname === '/logout';

  const categories = useMemo(
    () => ['All', ...new Set(products.map(product => product.category))],
    [products]
  );

  const showError = (e: Error) => window.alert(e.message);

  const applyProducts = (list: Product[]) => {
    setProducts(list);
    if (list.length === 0) return;
    setCartItems(prev => {
      let changed = false;
      const next = prev.map(item => {
        const latest = list.find(p => p.variantId === item.product.variantId);
        if (!latest || typeof latest.stock !== 'number') return item;
        const maxQty = latest.stock;
        const clampedQty = maxQty > 0 ? Math.min(item.quantity, maxQty) : item.quantity;
        if (
          item.product.stock !== latest.stock ||
          item.product.price !== latest.price ||
          item.product.image !== latest.image ||
          item.product.name !== latest.name ||
          item.product.code !== latest.code ||
          item.product.category !== latest.category ||
          item.product.soldOut !== latest.soldOut ||
          clampedQty !== item.quantity
        ) {
          changed = true;
          return {
            product: { ...latest },
            quantity: clampedQty,
          };
        }
        return item;
      });
      return changed ? next : prev;
    });
  };

  useEffect(() => {
    api.fetchProducts().then(applyProducts).catch(showError);
    api.fetchShippingSettings().then(setShippingSettings).catch(() => {});
  }, []);

  useEffect(() => {
    if (userId === null) return;
    api.getUser(userId)
      .then(u => {
        setProfile({ name: u.name, email: u.email, phone: u.phone ?? '' });
        if (typeof u.admin === 'boolean') {
          setIsAdmin(u.admin);
        }
      })
      .catch(showError);
    api.fetchAddresses(userId).then(setAddresses).catch(showError);
  }, [userId]);

  useEffect(() => {
    if (userId === null) return;
    api.fetchOrders(userId, products).then(setOrders).catch(showError);
  }, [userId, products]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      if (userId !== null && (profile.name || profile.email || profile.phone)) {
        window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      } else {
        window.localStorage.removeItem(PROFILE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [userId, profile]);

  useEffect(() => {
    try {
      if (userId !== null) {
        window.localStorage.setItem(AUTH_STORAGE_KEY, String(userId));
      } else {
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [userId]);

  useEffect(() => {
    try {
      if (isAdmin) {
        window.localStorage.setItem(ADMIN_STORAGE_KEY, 'true');
      } else {
        window.localStorage.removeItem(ADMIN_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [isAdmin]);

  useEffect(() => {
    try {
      if (authToken) {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, authToken);
      } else {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [authToken]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const clearSession = () => {
    setUserId(null);
    setIsAdmin(false);
    setAuthToken(null);
    setProfile(EMPTY_PROFILE);
    setCartItems([]);
    setOrders([]);
    setAddresses([]);
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      window.localStorage.removeItem(ADMIN_STORAGE_KEY);
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(PROFILE_STORAGE_KEY);
      window.localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleSignIn = (account: api.Account) => {
    setProfile({ name: account.name, email: account.email, phone: account.phone ?? '' });
    setUserId(account.id);
    setIsAdmin(Boolean(account.admin));
    setAuthToken(account.token ?? null);
  };

  const handleSignOut = () => {
    setLastUserName(profile.name);
    clearSession();
    navigate('/logout', { replace: true });
  };

  const handleAddToCart = (product: Product) => {
    const latest = products.find(p => p.variantId === product.variantId) ?? product;
    const stock = latest.stock;
    if (typeof stock === 'number' && stock <= 0) {
      window.alert(`${latest.name} is sold out.`);
      return;
    }
    setCartItems(prev => {
      const existing = prev.find(item => item.product.id === latest.id);
      if (existing) {
        if (typeof stock === 'number' && existing.quantity >= stock) {
          window.alert(`Only ${stock} left in stock for ${latest.name}.`);
          return prev;
        }
        return prev.map(item =>
          item.product.id === latest.id
            ? { product: latest, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product: latest, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      setCartItems(prev => prev.filter(item => item.product.id !== productId));
      return;
    }
    setCartItems(prev =>
      prev.map(item => {
        if (item.product.id !== productId) return item;
        const latest = products.find(p => p.variantId === item.product.variantId);
        const stock = latest?.stock ?? item.product.stock;
        const nextQty = typeof stock === 'number' ? Math.min(quantity, stock) : quantity;
        if (typeof stock === 'number' && quantity > stock) {
          window.alert(`Only ${stock} left in stock for ${item.product.name}.`);
        }
        return {
          product: latest ? { ...item.product, stock: latest.stock } : item.product,
          quantity: nextQty,
        };
      })
    );
  };

  const handleRemoveItem = (productId: number) => {
    setCartItems(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handlePlaceOrder = async (promoCode: string | null, giftWrap: boolean) => {
    if (userId === null) {
      navigate('/login', { state: { from: '/cart' } });
      return null;
    }
    const address = addresses.find(a => a.isDefault) ?? addresses[0];
    if (!address) {
      window.alert('Please add a delivery address first.');
      navigate('/profile?tab=addresses');
      return null;
    }
    try {
      const orderId = await api.placeOrder(userId, cartItems, address.id, promoCode, giftWrap);
      setCartItems([]);
      api.fetchProducts().then(applyProducts).catch(showError);
      return orderId;
    } catch (e) {
      showError(e as Error);
      return null;
    }
  };

  const changeAddresses = (action: (id: number) => Promise<unknown>) => {
    if (userId === null) return;
    action(userId)
      .then(() => api.fetchAddresses(userId))
      .then(setAddresses)
      .catch(showError);
  };

  const handleAddAddress = async (
    address: Omit<SavedAddress, 'id'> & { city?: string; state?: string; pincode?: string }
  ): Promise<string | null> => {
    if (userId === null) return 'Please sign in first.';
    try {
      await api.addAddress(userId, address);
      const next = await api.fetchAddresses(userId);
      setAddresses(next);
      return null;
    } catch (e) {
      return (e as Error).message || 'Could not save address.';
    }
  };

  const handleSetDefaultAddress = (addressId: string) =>
    changeAddresses(id => api.setDefaultAddress(id, addressId));

  const handleDeleteAddress = (addressId: string) =>
    changeAddresses(id => api.deleteAddress(id, addressId));

  const handleUpdateProfile = (next: UserProfile) => {
    if (userId === null) return;
    api.updateUser(userId, next).then(() => setProfile(next)).catch(showError);
  };

  return (
    <>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col bg-serein-cream text-serein-ink">
        {!isAuthScreen && (
          <>
            <AnnouncementBar />
            <Header
              categories={categories}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              cartCount={cartCount}
              profile={profile}
              isSignedIn={isSignedIn}
              isAdmin={isAdmin}
              onSignOut={handleSignOut}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          </>
        )}
        <div className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <CollectionPage
                  products={products}
                  categories={categories}
                  activeCategory={activeCategory}
                  onSelectCategory={setActiveCategory}
                  searchQuery={searchQuery}
                  onClearSearch={() => setSearchQuery('')}
                  onAddToCart={handleAddToCart}
                />
              }
            />
            <Route
              path="/profile"
              element={
                isSignedIn ? (
                  <ProfilePage
                    profile={profile}
                    onUpdateProfile={handleUpdateProfile}
                    orders={orders}
                    addresses={addresses}
                    onAddAddress={handleAddAddress}
                    onSetDefaultAddress={handleSetDefaultAddress}
                    onDeleteAddress={handleDeleteAddress}
                    isSignedIn={isSignedIn}
                  />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/cart"
              element={
                <CartPage
                  items={cartItems}
                  shippingSettings={shippingSettings}
                  onRefresh={() => {
                    api.fetchProducts().then(applyProducts).catch(() => {});
                    api.fetchShippingSettings().then(setShippingSettings).catch(() => {});
                  }}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemoveItem={handleRemoveItem}
                  onClearCart={handleClearCart}
                  onPlaceOrder={handlePlaceOrder}
                />
              }
            />
            <Route
              path="/admin"
              element={
                isSignedIn && isAdmin ? (
                  <AdminPage
                    profile={profile}
                    token={authToken ?? ''}
                    onCatalogChange={() => {
                      api.fetchProducts().then(applyProducts).catch(showError);
                    }}
                    onShippingChange={setShippingSettings}
                    onAuthExpired={() => {
                      clearSession();
                      navigate('/login', { replace: true });
                    }}
                  />
                ) : (
                  <Navigate to={isSignedIn ? '/' : '/login'} replace />
                )
              }
            />
            <Route
              path="/login"
              element={
                isSignedIn ? (
                  <Navigate
                    to={(location.state as { from?: string } | null)?.from === '/cart' ? '/cart' : '/'}
                    replace
                  />
                ) : (
                  <LoginPage onSignIn={handleSignIn} />
                )
              }
            />
            <Route
              path="/logout"
              element={
                <LogoutPage
                  lastUserName={lastUserName || profile.name}
                  cartCount={cartCount}
                  orderCount={orders.length}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        {!isAuthScreen && <Footer />}
      </div>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
