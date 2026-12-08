import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useShop } from '../../context/ShopContext';
import { IMAGES } from '../../data/catalog';

const INPUT_CLASS =
  'h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-[15px] font-medium text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

function GoogleGlyph() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function AuthModal() {
  const {
    user,
    config,
    loginModalOpen,
    authNotice,
    authError,
    closeLoginModal,
    startGoogleLogin,
    verifyAdminPassword,
    logout,
    returnTo,
  } = useAuth();
  const { showToast } = useShop();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const isAdminStep = Boolean(user?.pendingAdminVerify && !user?.isAdminVerified);

  useEffect(() => {
    if (loginModalOpen) {
      setLocalError(null);
      setPassword('');
    }
  }, [loginModalOpen, isAdminStep]);

  useEffect(() => {
    if (!loginModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLoginModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [loginModalOpen, closeLoginModal]);

  if (!loginModalOpen) return null;

  const displayError = localError || authError;

  async function handleAdminPasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setLocalError(null);
    if (!password) {
      setLocalError('Please enter the administrator password.');
      return;
    }

    setBusy(true);
    const result = await verifyAdminPassword(password);
    setBusy(false);

    if (!result.ok) {
      setLocalError(result.error || 'Administrator password verification failed.');
      return;
    }

    setPassword('');
    showToast('Administrator session verified.', 'success');
    navigate('/admin');
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={closeLoginModal}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeLoginModal}
          aria-label="Close login modal"
          className="absolute top-4 right-4 grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-slate-700 transition hover:border-brand hover:text-brand"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <img
            src={IMAGES.logo}
            alt="RK Brush Works seal"
            className="h-12 w-12 rounded-full border border-slate-200 object-cover"
          />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">
              RK Brush Works
            </p>
            <h2 id="auth-modal-title" className="text-xl font-bold text-ink">
              {isAdminStep ? 'Administrator Verification' : 'Sign in with Google'}
            </h2>
          </div>
        </div>

        {displayError && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{displayError}</span>
          </div>
        )}

        {authNotice && !displayError && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-brand-border bg-brand-soft p-3 text-sm font-medium text-ink">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            <span>{authNotice}</span>
          </div>
        )}

        {isAdminStep && user ? (
          <form onSubmit={handleAdminPasswordSubmit} className="mt-5 space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-brand-border bg-brand-soft/70 px-3.5 py-3">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-9 w-9 rounded-full border border-brand-border object-cover"
                />
              ) : (
                <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-white">
                  <ShieldCheck className="h-4 w-4" />
                </span>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-brand">
                  Verified Google Identity
                </p>
                <p className="truncate text-sm font-semibold text-ink">{user.email}</p>
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-verify-password"
                className="mb-1.5 block text-sm font-semibold text-ink"
              >
                Administrator Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-600" />
                <input
                  id="admin-verify-password"
                  type="password"
                  required
                  autoFocus
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className={`${INPUT_CLASS} pl-10`}
                />
              </div>
              <p className="mt-2 text-xs font-medium text-slate-600">
                Two-step verification required: verified Google administrator account plus
                administrator password. Five failed attempts trigger a 24-hour lockout.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="submit"
                disabled={busy}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
              >
                {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
                Unlock Admin Panel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  closeLoginModal();
                }}
                className="h-12 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-red-300 hover:text-red-700"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-6 space-y-4">
            <p className="text-sm leading-relaxed text-slate-700">
              Sign in securely with your Google account to save inquiries and manage your RK Brush
              Works profile.
            </p>

            <button
              type="button"
              onClick={() => startGoogleLogin(returnTo)}
              disabled={!config.googleConfigured}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 text-[15px] font-semibold text-ink shadow-sm transition hover:border-brand hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
            >
              <GoogleGlyph />
              Continue with Google
            </button>

            {!config.googleConfigured && (
              <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-medium text-amber-900">
                Google Sign-In is currently unavailable because OAuth is not configured on the
                server.
              </p>
            )}

            <p className="text-center text-xs font-medium text-slate-600">
              Protected by Google OpenID Connect &amp; HTTP-only session cookies.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
