import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  ArrowLeft,
  Gift,
  CheckCircle2,
  Tag,
} from 'lucide-react';
import type { CartItem, ShippingSettings } from '../types/Store';

interface CartPageProps {
  items: CartItem[];
  shippingSettings: ShippingSettings;
  onRefresh: () => void;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onClearCart: () => void;
  onPlaceOrder: (promoCode: string | null, giftWrap: boolean) => Promise<string | null>;
}

function CartPage({
  items,
  shippingSettings,
  onRefresh,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onPlaceOrder,
}: CartPageProps) {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [giftWrapChecked, setGiftWrapChecked] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  useEffect(() => {
    onRefresh();
    // Refresh latest backend prices, photos, and store settings when opening cart
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const freeShippingMin = Number(shippingSettings.freeShippingMin ?? 0);
  const shippingFee = Number(shippingSettings.shippingFee ?? 0);
  const giftWrapEnabled = Boolean(shippingSettings.giftWrapEnabled);
  const configuredGiftWrapFee = Number(shippingSettings.giftWrapFee ?? 0);

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const qualifiesForFreeShipping = subtotal >= freeShippingMin;
  const remainingForFreeShipping = Math.max(0, freeShippingMin - subtotal);
  const progressPct = freeShippingMin > 0 ? Math.min(100, (subtotal / freeShippingMin) * 100) : 100;

  const discount = appliedPromo === 'SEREIN10' ? Math.round(subtotal * 0.1) : 0;
  const shipping = items.length === 0 || qualifiesForFreeShipping ? 0 : shippingFee;
  const giftWrapApplied = giftWrapEnabled && giftWrapChecked;
  const giftWrapCharge = giftWrapApplied ? configuredGiftWrapFee : 0;
  const grandTotal = Math.max(0, subtotal - discount + shipping + giftWrapCharge);

  const handleApplyPromo = (event: React.FormEvent) => {
    event.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'SEREIN10') {
      setAppliedPromo(code);
      setPromoError('');
    } else {
      setPromoError('Try code SEREIN10 for 10% off your candles.');
    }
  };

  const handleCheckout = async () => {
    const orderId = await onPlaceOrder(appliedPromo, giftWrapApplied);
    setPlacedOrderId(orderId);
  };

  if (placedOrderId) {
    return (
      <main className="max-w-[1200px] mx-auto px-5 md:px-10 py-16">
        <div className="max-w-lg mx-auto bg-serein-surface border border-serein-border rounded-3xl p-8 md:p-10 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#e8f1ea] text-[#2f5d3a] flex items-center justify-center mb-5">
            <CheckCircle2 size={32} strokeWidth={1.6} />
          </div>
          <p className="text-xs uppercase tracking-[0.24em] text-serein-rose-dark font-medium mb-2">
            Thank You
          </p>
          <h1 className="font-serif text-3xl md:text-4xl text-serein-ink">
            Order Confirmed
          </h1>
          <p className="text-sm text-serein-muted mt-3 leading-relaxed">
            Your handcrafted Serein candles are being prepared with love.
            <br />
            Order ID: <span className="font-medium text-serein-ink">{placedOrderId}</span>
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
            <Link
              to="/profile?tab=orders"
              className="px-6 py-2.5 rounded-full bg-serein-rose-dark text-white text-sm font-medium hover:bg-serein-cocoa transition-colors"
            >
              View my orders
            </Link>
            <Link
              to="/"
              className="px-6 py-2.5 rounded-full border border-serein-rose text-serein-ink text-sm hover:bg-serein-blush transition-colors"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main>
      {/* Banner */}
      <section className="bg-serein-blush border-b border-serein-border px-6 md:px-10 py-10 md:py-12">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-serein-rose-dark font-medium mb-2">
              Your Selection
            </p>
            <h1 className="font-serif text-4xl md:text-5xl font-normal text-serein-ink">
              Shopping Cart
            </h1>
            <p className="text-sm text-serein-muted mt-2">
              {totalCount === 0
                ? 'Your cart is currently empty.'
                : `${totalCount} ${totalCount === 1 ? 'item' : 'items'} ready to bring warmth home.`}
            </p>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-2 self-start sm:self-end text-sm text-serein-ink border border-serein-rose/70 rounded-full px-5 py-2 hover:bg-serein-rose-dark hover:border-serein-rose-dark hover:text-white transition-colors"
          >
            <ArrowLeft size={15} />
            Continue shopping
          </Link>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-5 md:px-10 py-10">
        {items.length === 0 ? (
          <div className="bg-serein-surface border border-serein-border rounded-3xl px-6 py-16 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-serein-blush text-serein-rose-dark flex items-center justify-center mb-5">
              <ShoppingBag size={28} strokeWidth={1.5} />
            </div>
            <h2 className="font-serif text-3xl text-serein-ink">
              Your cart is empty
            </h2>
            <p className="text-sm text-serein-muted mt-2 max-w-md mx-auto">
              Explore our hand-poured soy jar candles, daisy wax melts, and floral gift packs.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 mt-7 px-7 py-3 rounded-full bg-serein-rose-dark text-white text-sm font-medium tracking-wide hover:bg-serein-cocoa transition-colors"
            >
              Browse collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">
            {/* Cart Items */}
            <div className="space-y-4">
              {/* Free Shipping Progress */}
              <div className="bg-serein-surface border border-serein-border rounded-2xl p-5">
                <div className="flex items-center gap-2.5 text-sm text-serein-ink mb-2.5">
                  <Gift size={18} className="text-serein-rose-dark shrink-0" />
                  {qualifiesForFreeShipping ? (
                    <span>
                      You unlocked <strong>free shipping!</strong>
                    </span>
                  ) : (
                    <span>
                      Add <strong>Rs. {remainingForFreeShipping.toFixed(2)}</strong> more for free shipping.
                    </span>
                  )}
                </div>
                <div className="h-2 rounded-full bg-serein-blush overflow-hidden">
                  <div
                    className="h-full rounded-full bg-serein-rose-dark transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Item Rows */}
              <div className="bg-serein-surface border border-serein-border rounded-2xl divide-y divide-serein-border">
                {items.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className={`w-24 h-24 rounded-xl border border-serein-border bg-serein-blush shrink-0 ${
                        product.imageFit === 'contain' ? 'object-contain bg-[#fdfaf7]' : 'object-cover'
                      }`}
                    />

                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-serein-muted">
                        {product.category}
                      </p>
                      <h3 className="text-base text-serein-ink leading-snug mt-0.5">
                        {product.name}
                      </h3>
                      <p className="text-xs text-serein-muted mt-0.5">
                        {product.code} · Rs. {product.price.toFixed(2)} each
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5 pt-2 sm:pt-0">
                      {/* Quantity Stepper */}
                      <div className="flex flex-col items-center gap-1">
                        <div className="flex items-center border border-serein-border rounded-full bg-serein-cream">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${product.name}`}
                            onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                            className="p-2 text-serein-ink hover:text-serein-rose-dark transition-colors"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-8 text-center text-sm font-medium text-serein-ink">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${product.name}`}
                            disabled={typeof product.stock === 'number' && quantity >= product.stock}
                            onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                            className="p-2 text-serein-ink hover:text-serein-rose-dark transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        {typeof product.stock === 'number' && quantity >= product.stock && (
                          <span className="text-[10px] text-serein-rose-dark">
                            Max {product.stock} in stock
                          </span>
                        )}
                      </div>

                      <p className="font-serif text-xl font-medium text-serein-ink min-w-[96px] text-right">
                        Rs. {(product.price * quantity).toFixed(2)}
                      </p>

                      <button
                        type="button"
                        aria-label={`Remove ${product.name}`}
                        onClick={() => onRemoveItem(product.id)}
                        className="p-2 rounded-full text-serein-muted hover:text-serein-rose-dark hover:bg-serein-blush transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={onClearCart}
                className="text-xs text-serein-muted hover:text-serein-rose-dark underline underline-offset-4"
              >
                Clear cart
              </button>
            </div>

            {/* Order Summary */}
            <aside className="bg-serein-surface border border-serein-border rounded-2xl p-6 lg:sticky lg:top-[110px]">
              <h2 className="font-serif text-2xl text-serein-ink pb-4 border-b border-serein-border">
                Order Summary
              </h2>

              <div className="py-5 space-y-3 text-sm border-b border-serein-border">
                <div className="flex items-center justify-between">
                  <span className="text-serein-muted">
                    Subtotal ({totalCount} {totalCount === 1 ? 'item' : 'items'})
                  </span>
                  <span className="text-serein-ink font-medium">
                    Rs. {subtotal.toFixed(2)}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex items-center justify-between text-[#2f5d3a]">
                    <span>Discount ({appliedPromo})</span>
                    <span>− Rs. {discount.toFixed(2)}</span>
                  </div>
                )}

                {giftWrapEnabled && (
                  <div className="space-y-2">
                    <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
                      <span className="inline-flex items-center gap-2 text-serein-muted">
                        <input
                          type="checkbox"
                          checked={giftWrapChecked}
                          onChange={e => setGiftWrapChecked(e.target.checked)}
                          className="accent-[#a86d70] w-4 h-4 rounded"
                        />
                        Gift Wrapping
                      </span>
                      <span className="text-serein-ink">
                        {configuredGiftWrapFee === 0
                          ? giftWrapChecked
                            ? 'Free'
                            : 'Complimentary'
                          : giftWrapChecked
                            ? `Rs. ${configuredGiftWrapFee.toFixed(2)}`
                            : `+ Rs. ${configuredGiftWrapFee.toFixed(2)}`}
                      </span>
                    </label>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-serein-muted">Shipping</span>
                  <span className="text-serein-ink">
                    {shipping === 0 ? 'Free' : `Rs. ${shipping.toFixed(2)}`}
                  </span>
                </div>
              </div>

              {/* Promo Code */}
              <form onSubmit={handleApplyPromo} className="py-4 border-b border-serein-border">
                <label
                  htmlFor="promo-code"
                  className="flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-serein-muted mb-2"
                >
                  <Tag size={13} />
                  Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo-code"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="SEREIN10"
                    className="flex-1 min-w-0 px-3.5 py-2 rounded-full border border-serein-border bg-serein-cream text-sm text-serein-ink outline-none focus:border-serein-rose"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-full border border-serein-rose text-sm text-serein-ink hover:bg-serein-blush transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {promoError && (
                  <p className="text-xs text-serein-rose-dark mt-1.5">{promoError}</p>
                )}
                {appliedPromo && (
                  <p className="text-xs text-[#2f5d3a] mt-1.5">
                    10% discount applied with {appliedPromo}.
                  </p>
                )}
              </form>

              <div className="flex items-baseline justify-between py-5">
                <span className="text-sm font-medium text-serein-ink">Total</span>
                <span className="font-serif text-3xl font-medium text-serein-ink">
                  Rs. {grandTotal.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="w-full py-3 rounded-full bg-serein-rose-dark text-white text-sm font-medium tracking-wide hover:bg-serein-cocoa transition-colors"
              >
                Place Order
              </button>

              <p className="text-[11px] text-center text-serein-muted mt-3">
                Hand-packed with care · Dispatched within 2–3 business days
              </p>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}

export default CartPage;
