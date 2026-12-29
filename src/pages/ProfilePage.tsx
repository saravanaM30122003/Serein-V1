import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  User,
  Package,
  MapPin,
  Check,
  Plus,
  Trash2,
  ArrowLeft,
  LogIn,
} from 'lucide-react';
import type { Order, SavedAddress, UserProfile } from '../types/Store';

interface ProfilePageProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  orders: Order[];
  addresses: SavedAddress[];
  onAddAddress: (
    address: Omit<SavedAddress, 'id'> & { city?: string; state?: string; pincode?: string }
  ) => Promise<string | null>;
  onSetDefaultAddress: (id: string) => void;
  onDeleteAddress: (id: string) => void;
  isSignedIn: boolean;
}

type ProfileTab = 'profile' | 'orders' | 'addresses';

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('');
}

function ProfilePage({
  profile,
  onUpdateProfile,
  orders,
  addresses,
  onAddAddress,
  onSetDefaultAddress,
  onDeleteAddress,
  isSignedIn,
}: ProfilePageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const activeTab: ProfileTab =
    initialTab === 'orders' || initialTab === 'addresses'
      ? initialTab
      : 'profile';

  const [formData, setFormData] = useState<UserProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressError, setAddressError] = useState('');
  const [savingAddress, setSavingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    fullName: profile.name,
    line1: '',
    city: '',
    state: '',
    pincode: '',
    phone: profile.phone,
  });

  useEffect(() => {
    setFormData(profile);
  }, [profile]);

  const setTab = (tab: ProfileTab) => {
    if (tab === 'profile') {
      setSearchParams({});
    } else {
      setSearchParams({ tab });
    }
  };

  const handleProfileSave = (event: React.FormEvent) => {
    event.preventDefault();
    onUpdateProfile(formData);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleAddressSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setAddressError('');
    const city = newAddress.city.trim();
    const state = newAddress.state.trim();
    const pincode = newAddress.pincode.trim();
    if (!newAddress.fullName.trim() || !newAddress.line1.trim() || !city || !state || !pincode) {
      setAddressError('Please fill in all required address fields.');
      return;
    }
    setSavingAddress(true);
    const error = await onAddAddress({
      label: newAddress.label.trim() || 'Home',
      fullName: newAddress.fullName.trim(),
      line1: newAddress.line1.trim(),
      cityStatePin: `${city}, ${state} ${pincode}`,
      city,
      state,
      pincode,
      phone: newAddress.phone.trim(),
      isDefault: addresses.length === 0,
    });
    setSavingAddress(false);
    if (error) {
      setAddressError(error);
      return;
    }
    setNewAddress({
      label: 'Home',
      fullName: profile.name,
      line1: '',
      city: '',
      state: '',
      pincode: '',
      phone: profile.phone,
    });
    setShowAddressForm(false);
  };

  const statusStyles: Record<Order['status'], string> = {
    PLACED: 'bg-serein-blush text-serein-rose-dark border-serein-rose/40',
    ACCEPTED: 'bg-[#fdf4e3] text-[#8a5d1c] border-[#ecd5a7]',
    SHIPPED: 'bg-[#eaf0f8] text-[#2e4d73] border-[#c9d8ec]',
    DELIVERED: 'bg-[#e8f1ea] text-[#2f5d3a] border-[#c8dfc9]',
    CANCELLED: 'bg-[#fbeaea] text-[#9b3d42] border-[#efc9cb]',
  };

  if (!isSignedIn) {
    return (
      <main className="max-w-[1600px] mx-auto px-5 md:px-10 py-16">
        <div className="max-w-md mx-auto bg-serein-surface border border-serein-border rounded-3xl p-8 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-serein-blush flex items-center justify-center text-serein-rose-dark mb-5">
            <User size={28} strokeWidth={1.5} />
          </div>
          <h1 className="font-serif text-3xl text-serein-ink">
            Welcome Back
          </h1>
          <p className="text-sm text-serein-muted mt-2 mb-6">
            Sign in to view your profile details, saved addresses, and Serein candle order history.
          </p>
          <Link
            to="/login"
            className="w-full py-3 rounded-full bg-serein-rose-dark text-white text-sm font-medium tracking-wide flex items-center justify-center gap-2 hover:bg-serein-cocoa transition-colors"
          >
            <LogIn size={16} />
            Sign in to Serein
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-serein-muted hover:text-serein-rose-dark mt-5"
          >
            <ArrowLeft size={15} />
            Back to collection
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main>
      {/* Banner */}
      <section className="bg-serein-blush border-b border-serein-border px-6 md:px-10 py-10 md:py-12">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-serein-rose-dark text-white font-serif text-2xl flex items-center justify-center shrink-0 shadow-xs">
              {getInitials(profile.name)}
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-serein-rose-dark font-medium mb-1">
                My Account
              </p>
              <h1 className="font-serif text-3xl md:text-4xl font-normal text-serein-ink leading-tight">
                {profile.name}
              </h1>
              <p className="text-sm text-serein-muted mt-0.5">
                {profile.email}
              </p>
            </div>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-2 self-start sm:self-center text-sm text-serein-ink border border-serein-rose/70 rounded-full px-5 py-2 hover:bg-serein-rose-dark hover:border-serein-rose-dark hover:text-white transition-colors"
          >
            <ArrowLeft size={15} />
            Continue shopping
          </Link>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-5 md:px-10 py-10">
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8">
          {/* Side Tabs */}
          <aside className="bg-serein-surface border border-serein-border rounded-2xl p-3 h-fit space-y-1">
            {[
              { id: 'profile' as const, label: 'Profile Details', icon: User },
              {
                id: 'orders' as const,
                label: `My Orders (${orders.length})`,
                icon: Package,
              },
              {
                id: 'addresses' as const,
                label: `Saved Addresses (${addresses.length})`,
                icon: MapPin,
              },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`w-full px-4 py-2.5 rounded-xl text-sm flex items-center gap-3 text-left transition-colors ${
                  activeTab === id
                    ? 'bg-serein-blush text-serein-ink font-medium border border-serein-rose/40'
                    : 'text-serein-muted border border-transparent hover:bg-serein-cream hover:text-serein-rose-dark'
                }`}
              >
                <Icon size={16} strokeWidth={1.6} />
                {label}
              </button>
            ))}
          </aside>

          {/* Content Panel */}
          <div className="min-w-0">
            {activeTab === 'profile' && (
              <div className="bg-serein-surface border border-serein-border rounded-2xl p-6 md:p-8">
                <h2 className="font-serif text-2xl md:text-3xl text-serein-ink mb-1">
                  Personal Information
                </h2>
                <p className="text-sm text-serein-muted mb-6">
                  Keep your contact details up to date for smooth deliveries and order updates.
                </p>

                <form onSubmit={handleProfileSave} className="space-y-5 max-w-lg">
                  <div>
                    <label
                      htmlFor="profile-name"
                      className="block text-xs uppercase tracking-[0.18em] text-serein-muted mb-2"
                    >
                      Full Name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData(prev => ({ ...prev, name: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-serein-border bg-serein-cream text-sm text-serein-ink outline-none focus:border-serein-rose"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-email"
                      className="block text-xs uppercase tracking-[0.18em] text-serein-muted mb-2"
                    >
                      Email Address
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData(prev => ({ ...prev, email: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-serein-border bg-serein-cream text-sm text-serein-ink outline-none focus:border-serein-rose"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-phone"
                      className="block text-xs uppercase tracking-[0.18em] text-serein-muted mb-2"
                    >
                      Phone Number
                    </label>
                    <input
                      id="profile-phone"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData(prev => ({ ...prev, phone: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-serein-border bg-serein-cream text-sm text-serein-ink outline-none focus:border-serein-rose"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-full bg-serein-rose-dark text-white text-sm font-medium tracking-wide hover:bg-serein-cocoa transition-colors"
                    >
                      Save changes
                    </button>

                    {savedNotice && (
                      <span className="inline-flex items-center gap-1.5 text-sm text-[#2f5d3a]">
                        <Check size={16} />
                        Profile updated
                      </span>
                    )}
                  </div>
                </form>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl md:text-3xl text-serein-ink">
                    Order History
                  </h2>
                  <span className="text-sm text-serein-muted">
                    {orders.length} {orders.length === 1 ? 'order' : 'orders'}
                  </span>
                </div>

                {orders.length === 0 ? (
                  <div className="bg-serein-surface border border-serein-border rounded-2xl p-10 text-center">
                    <Package size={32} strokeWidth={1.3} className="mx-auto text-serein-muted mb-3" />
                    <p className="text-serein-muted text-sm">
                      You haven&apos;t placed any orders yet.
                    </p>
                  </div>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-serein-surface border border-serein-border rounded-2xl overflow-hidden"
                    >
                      <div className="px-5 py-4 bg-serein-blush/50 border-b border-serein-border flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                          <div>
                            <p className="text-[11px] uppercase tracking-[0.16em] text-serein-muted">
                              Order ID
                            </p>
                            <p className="text-sm font-medium text-serein-ink">
                              {order.id}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] uppercase tracking-[0.16em] text-serein-muted">
                              Date
                            </p>
                            <p className="text-sm text-serein-ink">
                              {order.date}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          {order.giftWrap && (
                            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-serein-blush text-serein-rose-dark border border-serein-rose/40">
                              Gift wrapped
                            </span>
                          )}
                          <span
                            className={`text-xs font-medium px-3 py-1 rounded-full border ${
                              statusStyles[order.status]
                            }`}
                          >
                            {order.status}
                          </span>
                          <p className="font-serif text-xl text-serein-ink font-medium">
                            Rs. {order.total.toFixed(2)}
                          </p>
                        </div>
                      </div>

                      <div className="p-5 divide-y divide-serein-border/60">
                        {order.items.map((item, idx) => (
                          <div
                            key={`${order.id}-${idx}`}
                            className="py-3 first:pt-0 last:pb-0 flex items-center gap-4"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-14 h-14 rounded-xl object-cover bg-serein-blush border border-serein-border shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm text-serein-ink truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-serein-muted mt-0.5">
                                Qty: {item.quantity} × Rs. {item.price.toFixed(2)}
                              </p>
                            </div>
                            <p className="text-sm font-medium text-serein-ink shrink-0">
                              Rs. {(item.quantity * item.price).toFixed(2)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-2xl md:text-3xl text-serein-ink">
                    Saved Addresses
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setAddressError('');
                      setNewAddress(prev => ({
                        ...prev,
                        fullName: prev.fullName || profile.name,
                        phone: prev.phone || profile.phone,
                      }));
                      setShowAddressForm(prev => !prev);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm border border-serein-rose text-serein-ink rounded-full px-4 py-2 hover:bg-serein-rose-dark hover:border-serein-rose-dark hover:text-white transition-colors"
                  >
                    <Plus size={15} />
                    {showAddressForm ? 'Cancel' : 'Add address'}
                  </button>
                </div>

                {showAddressForm && (
                  <form
                    onSubmit={handleAddressSubmit}
                    className="bg-serein-surface border border-serein-border rounded-2xl p-6 space-y-4"
                  >
                    <h3 className="font-serif text-xl text-serein-ink">
                      New Shipping Address
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Label (e.g. Home, Office)"
                        value={newAddress.label}
                        onChange={(e) =>
                          setNewAddress(prev => ({ ...prev, label: e.target.value }))
                        }
                        required
                        className="px-4 py-2.5 rounded-xl border border-serein-border bg-serein-cream text-sm text-serein-ink outline-none focus:border-serein-rose"
                      />
                      <input
                        type="text"
                        placeholder="Full name"
                        value={newAddress.fullName}
                        onChange={(e) =>
                          setNewAddress(prev => ({ ...prev, fullName: e.target.value }))
                        }
                        required
                        className="px-4 py-2.5 rounded-xl border border-serein-border bg-serein-cream text-sm text-serein-ink outline-none focus:border-serein-rose"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Street address / Landmark"
                      value={newAddress.line1}
                      onChange={(e) =>
                        setNewAddress(prev => ({ ...prev, line1: e.target.value }))
                      }
                      required
                      className="w-full px-4 py-2.5 rounded-xl border border-serein-border bg-serein-cream text-sm text-serein-ink outline-none focus:border-serein-rose"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <input
                        type="text"
                        placeholder="City (e.g. Chennai)"
                        value={newAddress.city}
                        onChange={(e) =>
                          setNewAddress(prev => ({ ...prev, city: e.target.value }))
                        }
                        required
                        className="px-4 py-2.5 rounded-xl border border-serein-border bg-serein-cream text-sm text-serein-ink outline-none focus:border-serein-rose"
                      />
                      <input
                        type="text"
                        placeholder="State (e.g. Tamil Nadu)"
                        value={newAddress.state}
                        onChange={(e) =>
                          setNewAddress(prev => ({ ...prev, state: e.target.value }))
                        }
                        required
                        className="px-4 py-2.5 rounded-xl border border-serein-border bg-serein-cream text-sm text-serein-ink outline-none focus:border-serein-rose"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="PIN code (6 digits)"
                        value={newAddress.pincode}
                        onChange={(e) =>
                          setNewAddress(prev => ({
                            ...prev,
                            pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                          }))
                        }
                        required
                        className="px-4 py-2.5 rounded-xl border border-serein-border bg-serein-cream text-sm text-serein-ink outline-none focus:border-serein-rose"
                      />
                    </div>
                    <input
                      type="tel"
                      placeholder="Phone number (10–15 digits, e.g. 9876543210)"
                      value={newAddress.phone}
                      onChange={(e) =>
                        setNewAddress(prev => ({ ...prev, phone: e.target.value }))
                      }
                      required
                      className="w-full px-4 py-2.5 rounded-xl border border-serein-border bg-serein-cream text-sm text-serein-ink outline-none focus:border-serein-rose"
                    />
                    {addressError && (
                      <p className="text-xs text-[#9b3d42] bg-[#fbeaea] border border-[#efc9cb] rounded-xl px-3.5 py-2">
                        {addressError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={savingAddress}
                      className="px-6 py-2.5 rounded-full bg-serein-rose-dark text-white text-sm font-medium hover:bg-serein-cocoa transition-colors disabled:opacity-60"
                    >
                      {savingAddress ? 'Saving...' : 'Save address'}
                    </button>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`bg-serein-surface border rounded-2xl p-5 flex flex-col ${
                        addr.isDefault
                          ? 'border-serein-rose'
                          : 'border-serein-border'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs uppercase tracking-[0.18em] text-serein-rose-dark font-medium">
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-serein-blush text-serein-ink border border-serein-rose/40">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-serein-ink">
                        {addr.fullName}
                      </p>
                      <p className="text-sm text-serein-muted mt-1 leading-relaxed">
                        {addr.line1}
                        <br />
                        {addr.cityStatePin}
                        <br />
                        {addr.phone}
                      </p>
                      <div className="mt-auto pt-4 flex items-center justify-between gap-3">
                        {!addr.isDefault ? (
                          <button
                            type="button"
                            onClick={() => onSetDefaultAddress(addr.id)}
                            className="text-xs font-medium text-serein-rose-dark hover:underline"
                          >
                            Set as default
                          </button>
                        ) : (
                          <span />
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteAddress(addr.id)}
                          aria-label={`Remove ${addr.label} address`}
                          className="p-1.5 rounded-full text-serein-muted hover:text-serein-rose-dark hover:bg-serein-blush transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default ProfilePage;
