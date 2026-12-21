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
import { products } from './data/products';
import {
  defaultAddresses,
  defaultOrders,
  defaultProfile,
} from './data/storeDefaults';
import type { Product } from './types/Product';
import type { CartItem, Order, SavedAddress, UserProfile } from './types/Store';

const CART_STORAGE_KEY = 'serein_cart_items';
const PROFILE_STORAGE_KEY = 'serein_profile';
const AUTH_STORAGE_KEY = 'serein_signed_in';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialProfile(): UserProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return defaultProfile;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return {
      name: parsed.name?.trim() || defaultProfile.name,
      email: parsed.email?.trim() || defaultProfile.email,
      phone: parsed.phone?.trim() || defaultProfile.phone,
    };
  } catch {
    return defaultProfile;
  }
}

function loadInitialAuth(): boolean {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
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
  const [orders, setOrders] = useState<Order[]>(defaultOrders);
  const [addresses, setAddresses] = useState<SavedAddress[]>(defaultAddresses);
  const [isSignedIn, setIsSignedIn] = useState<boolean>(loadInitialAuth);

  const isAuthScreen =
    location.pathname === '/login' || location.pathname === '/logout';

  const categories = useMemo(
    () => ['All', ...new Set(products.map(product => product.category))],
    []
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, String(isSignedIn));
    } catch {
      // Ignore storage errors
    }
  }, [isSignedIn]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleSignIn = (nextProfile?: Partial<UserProfile>) => {
    if (nextProfile) {
      setProfile(prev => ({
        ...prev,
        ...nextProfile,
      }));
    }
    setIsSignedIn(true);
  };

  const handleSignOut = () => {
    setIsSignedIn(false);
    navigate('/logout');
  };

  const handleAddToCart = (product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      setCartItems(prev => prev.filter(item => item.product.id !== productId));
      return;
    }
    setCartItems(prev =>
      prev.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveItem = (productId: number) => {
    setCartItems(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handlePlaceOrder = (total: number) => {
    const orderId = `SRN-2026-${Math.floor(1050 + Math.random() * 8900)}`;
    const today = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newOrder: Order = {
      id: orderId,
      date: today,
      status: 'Processing',
      items: cartItems.map(({ product, quantity }) => ({
        name: product.name,
        quantity,
        price: product.price,
        image: product.image,
      })),
      total,
    };

    setOrders(prev => [newOrder, ...prev]);
    setCartItems([]);
    return orderId;
  };

  const handleAddAddress = (address: Omit<SavedAddress, 'id'>) => {
    const id = `addr-${Date.now()}`;
    setAddresses(prev => {
      const next = address.isDefault
        ? prev.map(item => ({ ...item, isDefault: false }))
        : prev;
      return [...next, { ...address, id }];
    });
  };

  const handleSetDefaultAddress = (id: string) => {
    setAddresses(prev =>
      prev.map(item => ({ ...item, isDefault: item.id === id }))
    );
  };

  const handleDeleteAddress = (id: string) => {
    setAddresses(prev => prev.filter(item => item.id !== id));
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
                <ProfilePage
                  profile={profile}
                  onUpdateProfile={setProfile}
                  orders={orders}
                  addresses={addresses}
                  onAddAddress={handleAddAddress}
                  onSetDefaultAddress={handleSetDefaultAddress}
                  onDeleteAddress={handleDeleteAddress}
                  isSignedIn={isSignedIn}
                />
              }
            />
            <Route
              path="/cart"
              element={
                <CartPage
                  items={cartItems}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemoveItem={handleRemoveItem}
                  onClearCart={handleClearCart}
                  onPlaceOrder={handlePlaceOrder}
                />
              }
            />
            <Route
              path="/login"
              element={<LoginPage profile={profile} onSignIn={handleSignIn} />}
            />
            <Route
              path="/logout"
              element={
                <LogoutPage
                  lastUserName={profile.name}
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
