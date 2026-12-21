import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Flame,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import type { UserProfile } from '../types/Store';

interface LoginPageProps {
  profile: UserProfile;
  onSignIn: (nextProfile?: Partial<UserProfile>) => void;
}

type AuthMode = 'signin' | 'signup';

function LoginPage({ profile, onSignIn }: LoginPageProps) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUseDemo = () => {
    setMode('signin');
    setEmail(profile.email);
    setPassword('serein2026');
    setError('');
    setForgotSent(false);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setForgotSent(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'signup' && !name.trim()) {
      setError('Please share your name so we can personalize your account.');
      return;
    }

    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    window.setTimeout(() => {
      if (mode === 'signup') {
        onSignIn({ name: name.trim(), email: trimmedEmail });
      } else if (trimmedEmail.toLowerCase() === profile.email.toLowerCase()) {
        onSignIn();
      } else {
        const inferredName = trimmedEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, letter => letter.toUpperCase());
        onSignIn({ name: inferredName, email: trimmedEmail });
      }
      navigate('/profile');
    }, 350);
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-[1.08fr_1fr] bg-serein-cream text-serein-ink">
      {/* Left Panel — Atmospheric Candle Sanctuary */}
      <section className="relative overflow-hidden bg-serein-cocoa text-[#faf2ee] min-h-[280px] lg:min-h-screen flex flex-col justify-between p-7 sm:p-10 lg:p-14">
        <img
          src="/products/velvet-ritual-amber-candle.jpg"
          alt="Lit amber soy wax candle in warm light"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#261c19] via-[#3a2e2b]/65 to-[#3a2e2b]/50" />

        {/* Ambient Candle Glow */}
        <div
          aria-hidden="true"
          className="candle-glow pointer-events-none absolute -top-16 -right-16 w-80 h-80 rounded-full bg-[#f4cfc8]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="candle-glow pointer-events-none absolute bottom-12 left-8 w-72 h-72 rounded-full bg-[#c98c8e]/25 blur-3xl"
        />

        {/* Top Bar inside Sanctuary */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <img
              src="/serein-logo.jpg"
              alt="Serein logo"
              className="w-11 h-11 rounded-full object-cover border border-[#f4cfc8]/60 shadow-md"
            />
            <div className="leading-none">
              <p className="font-serif text-2xl tracking-wide text-[#fffaf6]">
                Serein
              </p>
              <p className="text-[10px] uppercase tracking-[0.26em] text-[#f4cfc8] mt-0.5">
                Candle Studio
              </p>
            </div>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs tracking-wide text-[#f6e9e5] border border-[#f6e9e5]/30 rounded-full px-3.5 py-1.5 backdrop-blur-xs hover:bg-[#fffaf6]/15 transition-colors"
          >
            <ArrowLeft size={13} />
            Back to store
          </Link>
        </div>

        {/* Bottom Editorial Quote */}
        <div className="relative z-10 mt-10 lg:mt-0 max-w-md">
          <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#f4cfc8] mb-3">
            <Flame size={13} />
            Hand-Poured Apothecary
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-normal leading-[1.08] text-[#fffaf6]">
            Come home to
            <span className="italic text-[#f4cfc8]"> stillness.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#efe3de]/90 mt-4 leading-relaxed">
            Small-batch soy wax candles and delicate floral melts poured to soften your evenings and scent every quiet corner.
          </p>

          <div className="hidden sm:flex flex-wrap gap-2.5 mt-7">
            {['100% Soy Wax', 'Small Batch', 'Complimentary Gift Wrap'].map(tag => (
              <span
                key={tag}
                className="text-[11px] tracking-wide px-3.5 py-1.5 rounded-full border border-[#f4cfc8]/35 bg-[#fffaf6]/10 text-[#faf2ee] backdrop-blur-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Right Panel — Minimalist Sign-In Sanctuary */}
      <section className="flex flex-col justify-center px-6 sm:px-10 lg:px-14 xl:px-20 py-12 lg:py-16">
        <div className="w-full max-w-[440px] mx-auto">
          {/* Emblem */}
          <div className="flex items-center gap-3 mb-7">
            <div className="relative">
              <img
                src="/serein-logo.jpg"
                alt="Serein wax seal"
                className="w-14 h-14 rounded-full object-cover border-2 border-serein-rose/70 shadow-sm"
              />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-serein-rose-dark font-medium">
                {mode === 'signin' ? 'Welcome Back' : 'Join Our Circle'}
              </p>
              <h2 className="font-serif text-3xl text-serein-ink leading-tight">
                {mode === 'signin' ? 'Sign in to Serein' : 'Create your account'}
              </h2>
            </div>
          </div>

          {/* Mode Toggle Pill */}
          <div className="grid grid-cols-2 p-1 rounded-full bg-serein-blush border border-serein-border mb-7">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError('');
                setForgotSent(false);
              }}
              className={`py-2 rounded-full text-sm transition-all ${
                mode === 'signin'
                  ? 'bg-serein-surface text-serein-ink font-medium shadow-xs'
                  : 'text-serein-muted hover:text-serein-ink'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
                setForgotSent(false);
              }}
              className={`py-2 rounded-full text-sm transition-all ${
                mode === 'signup'
                  ? 'bg-serein-surface text-serein-ink font-medium shadow-xs'
                  : 'text-serein-muted hover:text-serein-ink'
              }`}
            >
              Create account
            </button>
          </div>

          {/* Form Card */}
          <form
            onSubmit={handleSubmit}
            className="bg-serein-surface border border-serein-border rounded-3xl p-6 sm:p-7 shadow-sm shadow-[#c98c8e]/10 space-y-4"
            noValidate
          >
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="login-name"
                  className="block text-[11px] uppercase tracking-[0.18em] text-serein-muted mb-1.5"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-serein-muted"
                  />
                  <input
                    id="login-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Meera Nair"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-serein-border bg-serein-cream text-sm text-serein-ink placeholder:text-serein-muted/60 outline-none focus:border-serein-rose"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="block text-[11px] uppercase tracking-[0.18em] text-serein-muted mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-serein-muted"
                />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-serein-border bg-serein-cream text-sm text-serein-ink placeholder:text-serein-muted/60 outline-none focus:border-serein-rose"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-[11px] uppercase tracking-[0.18em] text-serein-muted"
                >
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setForgotSent(true);
                    }}
                    className="text-xs text-serein-rose-dark hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-serein-muted"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signin' ? 'Enter your password' : 'At least 6 characters'}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-serein-border bg-serein-cream text-sm text-serein-ink placeholder:text-serein-muted/60 outline-none focus:border-serein-rose"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(prev => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-serein-muted hover:text-serein-rose-dark transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {mode === 'signin' && (
              <label className="flex items-center gap-2.5 pt-1 text-xs text-serein-muted cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-[#a86d70] w-4 h-4 rounded"
                />
                Keep me signed in on this device
              </label>
            )}

            {error && (
              <p className="text-xs text-[#9b3d42] bg-[#fbeaea] border border-[#efc9cb] rounded-xl px-3.5 py-2">
                {error}
              </p>
            )}

            {forgotSent && (
              <p className="text-xs text-[#2f5d3a] bg-[#e8f1ea] border border-[#c8dfc9] rounded-xl px-3.5 py-2">
                Reset link preview sent to {email.trim() || 'your inbox'}. For demo access, click &ldquo;Use demo account&rdquo; below.
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-3 rounded-full bg-serein-rose-dark text-white text-sm font-medium tracking-wide flex items-center justify-center gap-2 hover:bg-serein-cocoa transition-colors disabled:opacity-75"
            >
              {isSubmitting ? (
                'Lighting your sanctuary...'
              ) : (
                <>
                  {mode === 'signin' ? 'Sign in' : 'Create account'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>

            {mode === 'signin' && (
              <button
                type="button"
                onClick={handleUseDemo}
                className="w-full py-2.5 rounded-full border border-serein-border bg-serein-cream text-xs text-serein-ink flex items-center justify-center gap-1.5 hover:border-serein-rose hover:bg-serein-blush transition-colors"
              >
                <Sparkles size={13} className="text-serein-rose-dark" />
                Use demo account ({profile.name})
              </button>
            )}
          </form>

          <p className="text-center text-xs text-serein-muted mt-6">
            Just browsing today?{' '}
            <Link
              to="/"
              className="text-serein-rose-dark font-medium underline underline-offset-4 hover:text-serein-cocoa"
            >
              Continue as guest
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
