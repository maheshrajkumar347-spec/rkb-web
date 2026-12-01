import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Brush, Menu, Scale, X } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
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

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-white shadow-[0_1px_12px_rgba(17,24,39,0.06)]">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white shadow-sm">
            <Brush className="h-5 w-5" />
          </span>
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
                `rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-soft text-brand'
                    : 'text-slate-600 hover:bg-brand-soft hover:text-brand'
                }`
              }
            >
              {item.label}
              {item.to === '/compare' && compare.length > 0 && (
                <span className="ml-1 inline-grid h-4 min-w-[1rem] place-items-center rounded-full bg-brand px-1 text-[10px] font-semibold text-white">
                  {compare.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <SearchBar className="ml-auto hidden w-48 md:block lg:w-60" />

        <Link
          to="/contact"
          className="hidden h-11 shrink-0 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-sm shadow-brand/20 transition-colors hover:bg-brand-hover sm:inline-flex"
        >
          Request Quote
        </Link>

        <button
          type="button"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="ml-auto rounded-lg p-2 text-ink transition hover:bg-surface sm:ml-0 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-white px-4 pt-3 pb-5 shadow-lg lg:hidden">
          <SearchBar
            className="mb-3 md:hidden"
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
                  `flex items-center justify-between rounded-xl px-3 py-3 font-medium transition ${
                    isActive
                      ? 'bg-brand-soft text-brand'
                      : 'text-slate-700 hover:bg-surface hover:text-brand'
                  }`
                }
              >
                <span className="flex items-center gap-2">
                  {item.to === '/compare' && <Scale className="h-4 w-4" />}
                  {item.label}
                </span>
                {item.to === '/compare' && compare.length > 0 && (
                  <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-xs font-semibold text-white">
                    {compare.length}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
          <Link
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className="mt-3 flex h-11 items-center justify-center rounded-xl bg-brand font-semibold text-white transition hover:bg-brand-hover"
          >
            Request Quote
          </Link>
        </div>
      )}
    </header>
  );
}
