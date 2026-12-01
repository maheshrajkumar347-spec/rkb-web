import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface ShopContextValue {
  compare: string[];
  recent: string[];
  toggleCompare: (slug: string) => void;
  clearCompare: () => void;
  addRecent: (slug: string) => void;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
}

const COMPARE_KEY = 'rk_compare_slugs';
const RECENT_KEY = 'rk_recent_slugs';
const MAX_COMPARE = 4;
const MAX_RECENT = 8;

const ShopContext = createContext<ShopContextValue | null>(null);

function readStoredList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [compare, setCompare] = useState<string[]>(() => readStoredList(COMPARE_KEY));
  const [recent, setRecent] = useState<string[]>(() => readStoredList(RECENT_KEY));
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const toggleCompare = useCallback(
    (slug: string) => {
      setCompare((prev) => {
        if (prev.includes(slug)) {
          const next = prev.filter((item) => item !== slug);
          localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
          showToast('Removed from comparison list.');
          return next;
        }
        if (prev.length >= MAX_COMPARE) {
          showToast(`You can compare up to ${MAX_COMPARE} brushes at a time.`, 'error');
          return prev;
        }
        const next = [...prev, slug];
        localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
        showToast('Added to comparison list.', 'success');
        return next;
      });
    },
    [showToast],
  );

  const clearCompare = useCallback(() => {
    setCompare([]);
    localStorage.removeItem(COMPARE_KEY);
  }, []);

  const addRecent = useCallback((slug: string) => {
    setRecent((prev) => {
      const next = [slug, ...prev.filter((item) => item !== slug)].slice(0, MAX_RECENT);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <ShopContext.Provider
      value={{ compare, recent, toggleCompare, clearCompare, addRecent, showToast }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-20 right-4 z-50 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg transition-all ${
            toast.tone === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : toast.tone === 'success'
                ? 'border-brand-border bg-brand-soft text-brand'
                : 'border-line bg-white text-ink'
          }`}
        >
          {toast.text}
        </div>
      )}
    </ShopContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShop(): ShopContextValue {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return ctx;
}
