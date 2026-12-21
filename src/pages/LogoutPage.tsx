import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  LogIn,
  Package,
  ShoppingBag,
} from 'lucide-react';

interface LogoutPageProps {
  lastUserName: string;
  cartCount: number;
  orderCount: number;
}

function LogoutPage({ lastUserName, cartCount, orderCount }: LogoutPageProps) {
  const firstName = lastUserName.trim().split(/\s+/)[0] || 'Friend';

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#f6e9e5] via-[#faf6f2] to-[#f4cfc8]/55 flex flex-col justify-between px-6 py-8 sm:py-10 text-serein-ink">
      {/* Subtle Ambient Halos */}
      <div
        aria-hidden="true"
        className="candle-glow pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-[#f4cfc8]/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-20 w-80 h-80 rounded-full bg-[#c98c8e]/20 blur-3xl"
      />

      {/* Minimal Top Brand Bar */}
      <header className="relative z-10 max-w-[1200px] w-full mx-auto flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-3">
          <img
            src="/serein-logo.jpg"
            alt="Serein logo"
            className="w-11 h-11 rounded-full object-cover border border-serein-rose/50 shadow-xs"
          />
          <div className="leading-none">
            <p className="font-serif text-2xl tracking-wide text-serein-ink">
              Serein
            </p>
            <p className="text-[10px] uppercase tracking-[0.24em] text-serein-muted mt-0.5">
              Handcrafted Candles
            </p>
          </div>
        </Link>

        <Link
          to="/"
          className="text-xs sm:text-sm text-serein-muted hover:text-serein-rose-dark transition-colors underline underline-offset-4"
        >
          Return to shop
        </Link>
      </header>

      {/* Centerpiece Farewell Card */}
      <section className="relative z-10 max-w-[540px] w-full mx-auto my-10">
        <div className="bg-serein-surface/90 backdrop-blur-md border border-serein-border rounded-[2rem] p-8 sm:p-11 text-center shadow-xl shadow-[#c98c8e]/12">
          {/* Hand-drawn Resting Candle SVG with rising smoke wisps */}
          <div className="w-28 h-28 mx-auto mb-4 flex items-center justify-center rounded-full bg-serein-blush/80 border border-serein-rose/40">
            <svg
              viewBox="0 0 120 120"
              className="w-24 h-24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {/* Gentle rising smoke wisps */}
              <path
                className="smoke-wisp"
                d="M60 44 C56 36, 65 30, 59 22 C55 17, 61 13, 60 8"
                stroke="#c98c8e"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                className="smoke-wisp-delay"
                d="M60 44 C65 37, 56 31, 63 24 C66 20, 62 15, 64 11"
                stroke="#d9b4b0"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              {/* Soft blush glow halo */}
              <ellipse cx="60" cy="48" rx="16" ry="6" fill="#f4cfc8" opacity="0.55" />
              {/* Wick */}
              <path
                d="M60 54 L60 45"
                stroke="#2a2220"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* Tiny glowing ember tip */}
              <circle cx="60" cy="44" r="2.2" fill="#e89a7a" />
              {/* Candle Jar Body matching Serein logo style */}
              <ellipse
                cx="60"
                cy="58"
                rx="22"
                ry="6"
                fill="#fffdfb"
                stroke="#2a2220"
                strokeWidth="2"
              />
              <path
                d="M38 58 L38 86 C38 91, 82 91, 82 86 L82 58"
                fill="#f6e9e5"
                stroke="#2a2220"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Dripping wax wave */}
              <path
                d="M38 64 C44 68, 50 61, 56 66 C62 70, 68 62, 74 66 C78 68, 80 65, 82 64"
                stroke="#2a2220"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
              />
              {/* Botanical sprig peeking right */}
              <path
                d="M84 79 C89 72, 92 65, 93 58"
                stroke="#73645e"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <circle cx="93" cy="57" r="2" fill="#f4cfc8" />
              <circle cx="88" cy="64" r="1.8" fill="#c98c8e" />
              <circle cx="96" cy="67" r="1.8" fill="#f4cfc8" />
              {/* Highlight line */}
              <path
                d="M44 72 L44 82"
                stroke="#2a2220"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.7"
              />
            </svg>
          </div>

          <p className="text-[11px] uppercase tracking-[0.26em] text-serein-rose-dark font-medium mb-2">
            Safely Signed Out
          </p>

          <h1 className="font-serif text-4xl sm:text-[42px] font-normal text-serein-ink leading-tight">
            Until your next
            <span className="block italic text-serein-rose-dark">
              quiet moment, {firstName}.
            </span>
          </h1>

          <p className="text-sm sm:text-[15px] text-serein-muted mt-4 leading-relaxed max-w-sm mx-auto">
            We&apos;ve gently tucked away your session. Your cart and favourites will be waiting warmly whenever you return.
          </p>

          {/* Subtle Divider */}
          <div className="flex items-center justify-center gap-3 my-7">
            <span className="h-px w-12 bg-serein-border" />
            <span className="w-1.5 h-1.5 rounded-full bg-serein-rose" />
            <span className="h-px w-12 bg-serein-border" />
          </div>

          {/* Quiet Session Summary */}
          <div className="grid grid-cols-3 gap-2.5 bg-serein-cream border border-serein-border rounded-2xl p-4 mb-8">
            <div className="flex flex-col items-center">
              <ShoppingBag size={16} className="text-serein-rose-dark mb-1" strokeWidth={1.6} />
              <p className="font-serif text-xl text-serein-ink leading-none">
                {cartCount}
              </p>
              <p className="text-[11px] text-serein-muted mt-1">
                In cart
              </p>
            </div>
            <div className="flex flex-col items-center border-x border-serein-border">
              <Package size={16} className="text-serein-rose-dark mb-1" strokeWidth={1.6} />
              <p className="font-serif text-xl text-serein-ink leading-none">
                {orderCount}
              </p>
              <p className="text-[11px] text-serein-muted mt-1">
                Orders
              </p>
            </div>
            <div className="flex flex-col items-center">
              <Clock size={16} className="text-serein-rose-dark mb-1" strokeWidth={1.6} />
              <p className="font-serif text-xl text-serein-ink leading-none">
                Now
              </p>
              <p className="text-[11px] text-serein-muted mt-1">
                Signed out
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/login"
              className="flex-1 py-3 px-6 rounded-full bg-serein-rose-dark text-white text-sm font-medium tracking-wide inline-flex items-center justify-center gap-2 hover:bg-serein-cocoa transition-colors"
            >
              <LogIn size={16} />
              Sign back in
            </Link>
            <Link
              to="/"
              className="flex-1 py-3 px-6 rounded-full border border-serein-rose text-serein-ink text-sm tracking-wide inline-flex items-center justify-center gap-2 hover:bg-serein-blush transition-colors"
            >
              Browse collection
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* Quiet Footer Note */}
      <footer className="relative z-10 text-center text-xs text-serein-muted">
        Handmade with love for brighter moments · © 2026 Serein
      </footer>
    </main>
  );
}

export default LogoutPage;
