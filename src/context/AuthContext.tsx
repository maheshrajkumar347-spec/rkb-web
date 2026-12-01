import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { AuthUser } from '../types';

const TOKEN_KEY = 'rk_auth_token';

interface AuthConfig {
  googleClientId: string;
  otpPreviewMode: boolean;
  adminEmail: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  config: AuthConfig;
  loginModalOpen: boolean;
  openLoginModal: (initialTab?: 'google' | 'email' | 'phone' | 'admin') => void;
  closeLoginModal: () => void;
  initialModalTab: 'google' | 'email' | 'phone' | 'admin';
  setSession: (token: string, user: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(token));
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [initialModalTab, setInitialModalTab] = useState<
    'google' | 'email' | 'phone' | 'admin'
  >('google');
  const [config, setConfig] = useState<AuthConfig>({
    googleClientId: (import.meta.env.VITE_GOOGLE_CLIENT_ID as string) || '',
    otpPreviewMode: true,
    adminEmail: 'rkbrush247@gmail.com',
  });

  useEffect(() => {
    fetch('/api/auth/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AuthConfig | null) => {
        if (data) {
          setConfig((prev) => ({
            googleClientId: data.googleClientId || prev.googleClientId,
            otpPreviewMode: data.otpPreviewMode ?? prev.otpPreviewMode,
            adminEmail: data.adminEmail || prev.adminEmail,
          }));
        }
      })
      .catch(() => {
        // Backend may be offline during static preview
      });
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json() as Promise<{ user: AuthUser }>;
      })
      .then((data) => {
        if (active) setUser(data.user);
      })
      .catch(() => {
        if (active) {
          setToken(null);
          setUser(null);
          try {
            localStorage.removeItem(TOKEN_KEY);
          } catch {
            // ignore
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const setSession = useCallback((nextToken: string, nextUser: AuthUser) => {
    setToken(nextToken);
    setUser(nextUser);
    try {
      localStorage.setItem(TOKEN_KEY, nextToken);
    } catch {
      // ignore
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // ignore
    }
  }, []);

  const openLoginModal = useCallback(
    (tab: 'google' | 'email' | 'phone' | 'admin' = 'google') => {
      setInitialModalTab(tab);
      setLoginModalOpen(true);
    },
    [],
  );

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        config,
        loginModalOpen,
        openLoginModal,
        closeLoginModal,
        initialModalTab,
        setSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
