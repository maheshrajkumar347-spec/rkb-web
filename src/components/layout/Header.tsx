import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LogIn, LogOut, Menu, Scale, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useShop } from '../../context/ShopContext';
import { IMAGES } from '../../data/catalog';
import { SearchBar } from './SearchBar';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Products', end: false },
  { to: '/industries', label: 'Industries', end: false },
  { to: '/applications', label: 'Applications', end: false },
  { to: '/compare', label: 'Compare', end: false },
  { to: '/about', label: 'About', end: false },
  { to: '/contact', label: 'Contact', end: false },
] as const;

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { compare } = useShop();
  const { user, openLoginModal, logout } = useAuth();

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-white shadow-[0_1px_12px_rgba(17,24,39,0.06)]">
      <div className="mx-auto flex h-[78px] max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <img
            src={IMAGES.logo}
            alt="RK Brush Works — ESTD 1970"
            className="h-12 w-12 rounded-full border border-slate-200 bg-white object-cover shadow-sm"
          />
          <span className="font-heading text-[15px] font-bold leading-[1.15] text-ink">
            RK Brush
            <br />
            <span className="text-brand">Works</span>
          </span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-0.5 lg:flex" aria-label="Main">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-lg px-2.5 py-2 text-[14px] font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-soft text-brand'
                    : 'text-slate-700 hover:bg-brand-soft hover:text-brand'
                }`
              }
            >
              {item.label}
              {item.to === '/compare' && compare.length > 0 && (
                <span className="ml-1 inline-grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
                  {compare.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <SearchBar className="ml-auto hidden w-44 xl:block xl:w-56" />

        <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              {user.isAdminVerified ? (
                <Link
                  to="/admin"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-brand-border bg-brand-soft px-3.5 text-xs font-bold text-brand transition hover:bg-[#D6E8FF]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin Panel
                </Link>
              ) : (
                <span className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-ink">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt=""
                      className="h-5 w-5 rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-3.5 w-3.5 text-brand" />
                  )}
                  <span className="max-w-[120px] truncate">{user.name}</span>
                </span>
              )}
              <button
                type="button"
                onClick={() => void logout()}
                aria-label="Sign out"
                title="Sign out"
                className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white text-slate-700 transition hover:border-red-300 hover:text-red-700"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openLoginModal()}
              className="hidden h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-ink transition hover:border-brand hover:bg-brand-soft/60 hover:text-brand sm:inline-flex"
            >
              <LogIn className="h-4 w-4 text-brand" />
              Login
            </button>
          )}

          <Link
            to="/contact"
            className="hidden h-11 shrink-0 items-center rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-sm shadow-brand/20 transition-colors hover:bg-brand-hover sm:inline-flex"
          >
            Request Quote
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg p-2 text-ink transition hover:bg-surface lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-white px-4 pt-3 pb-5 shadow-lg lg:hidden">
          <SearchBar
            className="mb-3 xl:hidden"
            onNavigate={() => setMobileOpen(false)}
          />
          <nav className="space-y-1" aria-label="Mobile">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3 py-3 text-[15px] font-semibold transition ${
                    isActive
                      ? 'bg-brand-soft text-brand'
                      : 'text-slate-800 hover:bg-surface hover:text-brand'
                  }`
                }
              >
                <span className="flex items-center gap-2">
                  {item.to === '/compare' && <Scale className="h-4 w-4" />}
                  {item.label}
                </span>
                {item.to === '/compare' && compare.length > 0 && (
                  <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-xs font-bold text-white">
                    {compare.length}
                  </span>
                )}
              </NavLink>
            ))}

            {user?.isAdminVerified && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl bg-brand-soft px-3 py-3 text-[15px] font-bold text-brand"
              >
                <ShieldCheck className="h-4 w-4" /> Admin Dashboard
              </Link>
            )}
          </nav>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  void logout();
                  setMobileOpen(false);
                }}
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 text-sm font-semibold text-red-700"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openLoginModal();
                }}
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-ink"
              >
                <LogIn className="h-4 w-4 text-brand" /> Login
              </button>
            )}

            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="flex h-11 items-center justify-center rounded-xl bg-brand text-sm font-semibold text-white transition hover:bg-brand-hover"
            >
              Request Quote
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
