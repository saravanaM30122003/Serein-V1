
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  UserRound,
  ShoppingBag,
  Menu,
  X,
  User,
  Package,
  MapPin,
  LogOut,
  LogIn,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import type { UserProfile } from '../types/Store';

interface HeaderProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  cartCount: number;
  profile: UserProfile;
  isSignedIn: boolean;
  isAdmin: boolean;
  onSignOut: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('');
}

function Header({
  categories,
  activeCategory,
  onSelectCategory,
  cartCount,
  profile,
  isSignedIn,
  isAdmin,
  onSignOut,
  searchQuery,
  onSearchChange,
}: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileOpen(false);
        setIsMobileMenuOpen(false);
        setIsSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleCategoryClick = (cat: string) => {
    onSelectCategory(cat);
    setIsMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  const handleProfileNav = (path: string) => {
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);
    navigate(path);
  };

  const isCollectionPage = location.pathname === '/';

  return (
    <header className="w-full bg-serein-surface border-t-[3px] border-serein-rose border-b border-b-serein-border sticky top-0 z-30">
      <div className="max-w-[1600px] mx-auto px-5 lg:px-10">

        <div className="min-h-[84px] flex items-center justify-between gap-4 md:gap-6">

          {/* Logo */}
          <button
            type="button"
            onClick={() => handleCategoryClick('All')}
            className="flex items-center gap-3 shrink-0 text-left"
          >
            <img
              src="/serein-logo.jpg"
              alt="Serein logo"
              className="w-12 h-12 md:w-14 md:h-14 rounded-full object-cover border border-serein-border shadow-xs"
            />
            <div className="flex flex-col leading-none">
              <span className="font-serif text-2xl md:text-3xl font-medium tracking-wide text-serein-ink">
                Serein
              </span>
              <span className="text-[10px] uppercase tracking-[0.24em] text-serein-muted mt-0.5">
                Handcrafted Candles
              </span>
            </div>
          </button>

          {/* Desktop Navigation — synced with Collection category filters */}
          <nav
            aria-label="Product categories"
            className="hidden lg:flex items-center gap-2 xl:gap-3"
          >
            {categories.map((cat) => {
              const isActive = isCollectionPage && activeCategory === cat;
              const label = cat === 'All' ? 'Shop All' : cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryClick(cat)}
                  className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-serein-blush text-serein-ink font-medium border border-serein-rose/60'
                      : 'text-serein-muted border border-transparent hover:text-serein-rose-dark hover:bg-serein-cream'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4 shrink-0 text-serein-ink">

            <button
              type="button"
              aria-label="Search"
              onClick={() => {
                setIsSearchOpen(prev => !prev);
                setIsProfileOpen(false);
              }}
              className={`p-2 rounded-full transition-colors hover:bg-serein-blush hover:text-serein-rose-dark ${
                isSearchOpen ? 'bg-serein-blush text-serein-rose-dark' : ''
              }`}
            >
              <Search size={20} strokeWidth={1.5} />
            </button>

            {/* Profile Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                aria-label="Account menu"
                aria-expanded={isProfileOpen}
                aria-haspopup="menu"
                onClick={() => {
                  setIsProfileOpen(prev => !prev);
                  setIsSearchOpen(false);
                }}
                className={`flex items-center gap-1 p-2 rounded-full transition-colors hover:bg-serein-blush hover:text-serein-rose-dark ${
                  isProfileOpen || location.pathname === '/profile'
                    ? 'bg-serein-blush text-serein-rose-dark'
                    : ''
                }`}
              >
                <UserRound size={20} strokeWidth={1.5} />
                <ChevronDown
                  size={14}
                  strokeWidth={1.8}
                  className={`hidden sm:block transition-transform duration-200 ${
                    isProfileOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isProfileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-serein-surface border border-serein-border shadow-xl shadow-[#3a2e2b]/10 overflow-hidden z-40"
                >
                  {/* Profile Header */}
                  <div className="px-4 py-3.5 bg-serein-blush/70 border-b border-serein-border flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-serein-rose-dark text-white text-sm font-medium flex items-center justify-center shrink-0">
                      {isSignedIn ? getInitials(profile.name) : <User size={18} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-serein-ink truncate">
                        {isSignedIn ? profile.name : 'Guest Shopper'}
                      </p>
                      <p className="text-xs text-serein-muted truncate">
                        {isSignedIn ? profile.email : 'Sign in for order history'}
                      </p>
                    </div>
                  </div>

                  {/* Dropdown Links */}
                  <div className="py-1.5">
                    {isSignedIn && isAdmin && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleProfileNav('/admin')}
                        className="w-full px-4 py-2.5 text-left text-sm text-serein-rose-dark font-medium flex items-center gap-3 transition-colors hover:bg-serein-cream"
                      >
                        <ShieldCheck size={16} strokeWidth={1.6} />
                        Admin Panel
                      </button>
                    )}

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleProfileNav('/profile')}
                      className="w-full px-4 py-2.5 text-left text-sm text-serein-ink flex items-center gap-3 transition-colors hover:bg-serein-cream hover:text-serein-rose-dark"
                    >
                      <User size={16} strokeWidth={1.6} className="text-serein-muted" />
                      My Profile
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleProfileNav('/profile?tab=orders')}
                      className="w-full px-4 py-2.5 text-left text-sm text-serein-ink flex items-center gap-3 transition-colors hover:bg-serein-cream hover:text-serein-rose-dark"
                    >
                      <Package size={16} strokeWidth={1.6} className="text-serein-muted" />
                      My Orders
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleProfileNav('/profile?tab=addresses')}
                      className="w-full px-4 py-2.5 text-left text-sm text-serein-ink flex items-center gap-3 transition-colors hover:bg-serein-cream hover:text-serein-rose-dark"
                    >
                      <MapPin size={16} strokeWidth={1.6} className="text-serein-muted" />
                      Saved Addresses
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleProfileNav('/cart')}
                      className="w-full px-4 py-2.5 text-left text-sm text-serein-ink flex items-center justify-between transition-colors hover:bg-serein-cream hover:text-serein-rose-dark"
                    >
                      <span className="flex items-center gap-3">
                        <ShoppingBag size={16} strokeWidth={1.6} className="text-serein-muted" />
                        My Cart
                      </span>
                      {cartCount > 0 && (
                        <span className="text-[11px] font-medium bg-serein-blush text-serein-rose-dark border border-serein-rose/40 rounded-full px-2 py-0.5">
                          {cartCount}
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Sign in / out */}
                  <div className="border-t border-serein-border py-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsProfileOpen(false);
                        if (isSignedIn) {
                          onSignOut();
                        } else {
                          navigate('/login');
                        }
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-serein-muted flex items-center gap-3 transition-colors hover:bg-serein-cream hover:text-serein-rose-dark"
                    >
                      {isSignedIn ? (
                        <>
                          <LogOut size={16} strokeWidth={1.6} />
                          Sign out
                        </>
                      ) : (
                        <>
                          <LogIn size={16} strokeWidth={1.6} />
                          Sign in
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Cart Button */}
            <Link
              to="/cart"
              aria-label="Shopping cart"
              className={`relative p-2 rounded-full transition-colors hover:bg-serein-blush hover:text-serein-rose-dark ${
                location.pathname === '/cart'
                  ? 'bg-serein-blush text-serein-rose-dark'
                  : ''
              }`}
            >
              <ShoppingBag size={20} strokeWidth={1.5} />

              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-serein-rose-dark text-white text-[10px] font-medium rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(prev => !prev)}
              className="lg:hidden p-2 rounded-full transition-colors hover:bg-serein-blush"
              aria-label="Menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? (
                <X size={22} strokeWidth={1.5} />
              ) : (
                <Menu size={22} strokeWidth={1.5} />
              )}
            </button>

          </div>
        </div>

        {/* Expandable Search Bar */}
        {isSearchOpen && (
          <div className="pb-4 pt-1 border-t border-serein-border/60">
            <div className="relative max-w-md ml-auto">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-serein-muted"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (location.pathname !== '/') {
                    navigate('/');
                  }
                }}
                placeholder="Search candles, wax melts, or codes..."
                className="w-full pl-10 pr-4 py-2 rounded-full border border-serein-border bg-serein-cream text-sm text-serein-ink placeholder:text-serein-muted/70 outline-none focus:border-serein-rose"
                autoFocus
              />
            </div>
          </div>
        )}

        {/* Mobile Category Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden pb-4 pt-3 border-t border-serein-border space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.2em] text-serein-muted px-3 pb-1">
              Categories
            </p>
            {categories.map((cat) => {
              const isActive = isCollectionPage && activeCategory === cat;
              const label = cat === 'All' ? 'Shop All' : cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryClick(cat)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${
                    isActive
                      ? 'bg-serein-blush text-serein-ink font-medium'
                      : 'text-serein-muted hover:bg-serein-cream hover:text-serein-rose-dark'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

      </div>
    </header>
  );
}

export default Header;
