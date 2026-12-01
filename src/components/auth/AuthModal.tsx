import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LoaderCircle,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useShop } from '../../context/ShopContext';
import { IMAGES } from '../../data/catalog';
import type { AuthUser } from '../../types';

type AuthTab = 'google' | 'email' | 'phone' | 'admin';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
          }) => void;
          renderButton: (
            el: HTMLElement,
            opts: Record<string, string | number>,
          ) => void;
        };
      };
    };
  }
}

const INPUT_CLASS =
  'h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-[15px] font-medium text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

export function AuthModal() {
  const {
    loginModalOpen,
    closeLoginModal,
    initialModalTab,
    config,
    setSession,
  } = useAuth();
  const { showToast } = useShop();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AuthTab>(initialModalTab);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Email flow state
  const [emailName, setEmailName] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [emailCodeSent, setEmailCodeSent] = useState(false);
  const [emailCode, setEmailCode] = useState('');
  const [emailPreviewOtp, setEmailPreviewOtp] = useState<string | null>(null);

  // Phone flow state
  const [phoneName, setPhoneName] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneOtp, setPhoneOtp] = useState('');
  const [phonePreviewOtp, setPhonePreviewOtp] = useState<string | null>(null);

  // Admin flow state
  const [adminEmail, setAdminEmail] = useState(config.adminEmail || 'rkbrush247@gmail.com');
  const [adminPassword, setAdminPassword] = useState('');

  const googleBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (loginModalOpen) {
      setTab(initialModalTab);
      setError(null);
      setNotice(null);
      setAdminEmail(config.adminEmail || 'rkbrush247@gmail.com');
    }
  }, [loginModalOpen, initialModalTab, config.adminEmail]);

  useEffect(() => {
    if (!loginModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLoginModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [loginModalOpen, closeLoginModal]);

  const handleSuccess = useCallback(
    (token: string, user: AuthUser) => {
      setSession(token, user);
      closeLoginModal();
      showToast(`Signed in as ${user.name}`, 'success');
      if (user.role === 'admin') {
        navigate('/admin');
      }
    },
    [setSession, closeLoginModal, showToast, navigate],
  );

  // Load Google Identity Services script when Google tab is open & GOOGLE_CLIENT_ID exists
  useEffect(() => {
    if (!loginModalOpen || tab !== 'google' || !config.googleClientId) return;

    const initGoogleButton = () => {
      const gsi = window.google?.accounts?.id;
      if (!gsi || !googleBtnRef.current) return;
      googleBtnRef.current.innerHTML = '';
      gsi.initialize({
        client_id: config.googleClientId,
        callback: async (response: { credential?: string }) => {
          if (!response.credential) {
            setError('Google sign-in did not return a credential.');
            return;
          }
          setBusy(true);
          setError(null);
          try {
            const res = await fetch('/api/auth/google', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ credential: response.credential }),
            });
            const data = await res.json();
            if (!res.ok) {
              if (data.requiresPassword) {
                setTab('admin');
                setNotice(data.error);
                return;
              }
              throw new Error(data.error || 'Google sign-in failed.');
            }
            handleSuccess(data.token, data.user);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Google sign-in failed.');
          } finally {
            setBusy(false);
          }
        },
      });
      gsi.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 340,
        text: 'continue_with',
      });
    };

    if (window.google?.accounts?.id) {
      initGoogleButton();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    );
    if (existing) {
      existing.addEventListener('load', initGoogleButton);
      return () => existing.removeEventListener('load', initGoogleButton);
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGoogleButton;
    document.head.appendChild(script);
  }, [loginModalOpen, tab, config.googleClientId, handleSuccess]);

  if (!loginModalOpen) return null;

  async function handleEmailSend(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/email/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.requiresPassword) {
          setAdminEmail(emailInput.trim().toLowerCase());
          setTab('admin');
          setNotice(data.error);
          return;
        }
        throw new Error(data.error || 'Could not send verification code.');
      }
      setEmailCodeSent(true);
      setEmailPreviewOtp(data.previewOtp || null);
      setNotice(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Email request failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleEmailVerify(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/email/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput,
          name: emailName,
          code: emailCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed.');
      handleSuccess(data.token, data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handlePhoneSend(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/phone/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send OTP.');
      setPhoneOtpSent(true);
      setPhonePreviewOtp(data.previewOtp || null);
      setNotice(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Phone OTP failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handlePhoneVerify(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/phone/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phoneInput,
          name: phoneName,
          code: phoneOtp,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid OTP.');
      handleSuccess(data.token, data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleAdminSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: adminEmail,
          password: adminPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Admin login failed.');
      }
      setAdminPassword('');
      handleSuccess(data.token, data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin login failed.');
    } finally {
      setBusy(false);
    }
  }

  const tabs: { id: AuthTab; label: string }[] = [
    { id: 'google', label: 'Google' },
    { id: 'email', label: 'Email' },
    { id: 'phone', label: 'Phone OTP' },
    { id: 'admin', label: 'Admin' },
  ];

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
              Sign in to your account
            </h2>
          </div>
        </div>

        <div
          role="tablist"
          className="mt-5 grid grid-cols-4 gap-1.5 rounded-xl border border-line bg-surface p-1"
        >
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => {
                setTab(item.id);
                setError(null);
                setNotice(null);
              }}
              className={`h-9 rounded-lg text-xs font-semibold transition ${
                tab === item.id
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-brand-border bg-brand-soft px-3.5 py-3 text-sm font-medium text-ink">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            <span>{notice}</span>
          </div>
        )}

        {tab === 'google' && (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-slate-700">
              Continue quickly with your verified Google account. Your session is verified on
              our server and saved securely.
            </p>

            {config.googleClientId ? (
              <div className="flex flex-col items-center rounded-xl border border-line bg-surface p-4">
                <div ref={googleBtnRef} />
                {busy && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin text-brand" />
                    Verifying Google credential…
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
                <p className="font-semibold">Google OAuth Client ID not configured yet</p>
                <p className="mt-1 text-xs leading-relaxed text-amber-900">
                  Add <code className="rounded bg-white px-1 py-0.5 font-mono">GOOGLE_CLIENT_ID</code>{' '}
                  in <code className="rounded bg-white px-1 py-0.5 font-mono">server/.env</code>{' '}
                  and restart the backend to enable one-click Google sign-in. You can use{' '}
                  <strong>Email</strong>, <strong>Phone OTP</strong>, or <strong>Admin</strong>{' '}
                  sign-in right now.
                </p>
              </div>
            )}
          </div>
        )}

        {tab === 'email' && (
          <div className="mt-5">
            {!emailCodeSent ? (
              <form onSubmit={handleEmailSend} className="space-y-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700">
                    Full Name (for new users)
                  </label>
                  <input
                    value={emailName}
                    onChange={(e) => setEmailName(e.target.value)}
                    placeholder="e.g. Rajesh Sharma"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700">
                    Work Email *
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="you@company.com"
                      className={`${INPUT_CLASS} pl-10`}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
                >
                  {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
                  Continue with Email
                </button>
              </form>
            ) : (
              <form onSubmit={handleEmailVerify} className="space-y-3">
                {emailPreviewOtp && (
                  <div className="rounded-xl border border-slate-200 bg-surface px-3.5 py-2.5 text-xs text-slate-700">
                    Verification code (preview mode):{' '}
                    <span className="font-mono text-sm font-bold text-brand">
                      {emailPreviewOtp}
                    </span>
                  </div>
                )}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700">
                    Enter 6-digit verification code *
                  </label>
                  <input
                    required
                    inputMode="numeric"
                    value={emailCode}
                    onChange={(e) => setEmailCode(e.target.value)}
                    placeholder="6-digit code"
                    className={`${INPUT_CLASS} font-mono tracking-widest`}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEmailCodeSent(false);
                      setEmailCode('');
                      setEmailPreviewOtp(null);
                    }}
                    className="h-12 rounded-xl border border-line px-4 text-sm font-semibold text-slate-700 hover:border-brand hover:text-brand"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
                  >
                    {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
                    Verify &amp; Sign In
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {tab === 'phone' && (
          <div className="mt-5">
            {!phoneOtpSent ? (
              <form onSubmit={handlePhoneSend} className="space-y-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700">
                    Your Name (optional)
                  </label>
                  <input
                    value={phoneName}
                    onChange={(e) => setPhoneName(e.target.value)}
                    placeholder="e.g. Mahesh Patel"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700">
                    Mobile / WhatsApp Number *
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      type="tel"
                      required
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="+91 98765 43210"
                      className={`${INPUT_CLASS} pl-10`}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
                >
                  {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
                  Send OTP
                </button>
              </form>
            ) : (
              <form onSubmit={handlePhoneVerify} className="space-y-3">
                {phonePreviewOtp && (
                  <div className="rounded-xl border border-slate-200 bg-surface px-3.5 py-2.5 text-xs text-slate-700">
                    SMS OTP (preview mode):{' '}
                    <span className="font-mono text-sm font-bold text-brand">
                      {phonePreviewOtp}
                    </span>
                  </div>
                )}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700">
                    Enter 6-digit OTP *
                  </label>
                  <input
                    required
                    inputMode="numeric"
                    value={phoneOtp}
                    onChange={(e) => setPhoneOtp(e.target.value)}
                    placeholder="6-digit OTP"
                    className={`${INPUT_CLASS} font-mono tracking-widest`}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPhoneOtpSent(false);
                      setPhoneOtp('');
                      setPhonePreviewOtp(null);
                    }}
                    className="h-12 rounded-xl border border-line px-4 text-sm font-semibold text-slate-700 hover:border-brand hover:text-brand"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
                  >
                    {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
                    Verify OTP &amp; Sign In
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {tab === 'admin' && (
          <form onSubmit={handleAdminSubmit} className="mt-5 space-y-3.5">
            <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs font-medium text-slate-700">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand" />
              <span>
                Administrator portal for <strong>{config.adminEmail}</strong> (5 wrong
                attempts trigger a 24-hour lockout).
              </span>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700">
                Admin Email *
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700">
                Password *
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className={`${INPUT_CLASS} pl-10`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
            >
              {busy ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              Sign In as Admin
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
