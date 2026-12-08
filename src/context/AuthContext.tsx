import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { AuthUser } from '../types';

interface AuthConfig {
  googleConfigured: boolean;
  googleClientId: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  config: AuthConfig;
  loginModalOpen: boolean;
  authNotice: string | null;
  authError: string | null;
  openLoginModal: (returnPath?: string) => void;
  closeLoginModal: () => void;
  startGoogleLogin: (returnPath?: string) => void;
  verifyAdminPassword: (password: string) => Promise<{ ok: boolean; error?: string }>;
  refreshSession: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
  returnTo: string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [returnTo, setReturnTo] = useState('/');
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [config, setConfig] = useState<AuthConfig>({
    googleConfigured: Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID),
    googleClientId: (import.meta.env.VITE_GOOGLE_CLIENT_ID as string) || '',
  });

  const location = useLocation();
  const navigate = useNavigate();

  const refreshSession = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const res = await fetch('/api/auth/me', {
        credentials: 'include',
      });
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const data = (await res.json()) as { authenticated: boolean; user: AuthUser | null };
      if (data.authenticated && data.user) {
        setUser(data.user);
        return data.user;
      }
      setUser(null);
      return null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch('/api/auth/config', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AuthConfig | null) => {
        if (data) {
          setConfig((prev) => ({
            googleConfigured: data.googleConfigured ?? prev.googleConfigured,
            googleClientId: data.googleClientId || prev.googleClientId,
          }));
        }
      })
      .catch(() => {
        // Static preview fallback when API server is stopped
      });

    refreshSession();
  }, [refreshSession]);

  // Handle Google OAuth redirect result flags (?login=admin-verify | success | error | cancelled)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const loginState = params.get('login');
    if (!loginState) return;

    if (loginState === 'admin-verify') {
      setAuthError(null);
      setAuthNotice('Google identity verified. Enter your administrator password to unlock the Admin Panel.');
      setLoginModalOpen(true);
      refreshSession();
    } else if (loginState === 'error') {
      setAuthError('Google sign-in could not be completed. Please try again.');
      setLoginModalOpen(true);
    } else if (loginState === 'cancelled') {
      setAuthNotice('Google sign-in was cancelled.');
    }

    params.delete('login');
    const cleanedSearch = params.toString();
    navigate(
      {
        pathname: location.pathname,
        search: cleanedSearch ? `?${cleanedSearch}` : '',
      },
      { replace: true },
    );
  }, [location.pathname, location.search, navigate, refreshSession]);

  // Keep modal focused on password step whenever session is waiting for 2-step admin verification
  useEffect(() => {
    if (user?.pendingAdminVerify && !user.isAdminVerified) {
      setAuthNotice('Google identity verified. Enter your administrator password to continue.');
      setLoginModalOpen(true);
    }
  }, [user]);

  const openLoginModal = useCallback((targetPath = '/') => {
    setAuthError(null);
    setReturnTo(targetPath.startsWith('/') ? targetPath : '/');
    setLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false);
    setAuthError(null);
  }, []);

  const startGoogleLogin = useCallback(
    (targetPath?: string) => {
      const nextPath = targetPath || returnTo || '/';
      const safePath = nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/';
      window.location.href = `/api/auth/google/login?returnTo=${encodeURIComponent(safePath)}`;
    },
    [returnTo],
  );

  const verifyAdminPassword = useCallback(
    async (password: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/auth/admin/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ password }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          user?: AuthUser;
          error?: string;
        };

        if (!res.ok || !data.ok || !data.user) {
          return {
            ok: false,
            error: data.error || 'Administrator verification failed.',
          };
        }

        setUser(data.user);
        setAuthError(null);
        setAuthNotice(null);
        setLoginModalOpen(false);
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'Could not reach authentication server.',
        };
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // ignore network failures on client sign-out
    } finally {
      setUser(null);
      setAuthNotice(null);
      setAuthError(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        config,
        loginModalOpen,
        authNotice,
        authError,
        openLoginModal,
        closeLoginModal,
        startGoogleLogin,
        verifyAdminPassword,
        refreshSession,
        logout,
        returnTo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
