import { Link } from 'react-router-dom';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES, IMAGES } from '../../data/catalog';
import { gmailComposeUrl, SITE_CONFIG, whatsappUrl } from '../../data/site';

const FOOTER_INDUSTRIES = [
  'Printing industry',
  'Pharma industry',
  'Boiler industry',
  'Fly ash industry',
  'Glass industry',
  'Road cleaning industry',
  'Solar industry',
  'Customize',
] as const;

export function Footer() {
  const { user, openLoginModal } = useAuth();

  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3 font-heading text-base font-bold text-ink">
            <img
              src={IMAGES.logo}
              alt="RK Brush Works — ESTD 1970"
              className="h-11 w-11 rounded-full border border-slate-200 object-cover"
            />
            {SITE_CONFIG.name}
          </div>
          <p className="mt-4 max-w-xs text-sm font-medium text-slate-700">
            {SITE_CONFIG.tagline}. OEM, custom and bulk supply for industry across India.
          </p>

          <div className="mt-5 space-y-2.5 text-sm font-medium">
            <a
              href={SITE_CONFIG.phoneHref}
              className="flex items-center gap-2 text-slate-700 transition hover:text-brand"
            >
              <Phone className="h-4 w-4 text-brand" />
              {SITE_CONFIG.phone}
            </a>
            <a
              href={gmailComposeUrl('Brush enquiry')}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-slate-700 transition hover:text-brand"
            >
              <Mail className="h-4 w-4 text-brand" />
              {SITE_CONFIG.email}
            </a>
            <a
              href={whatsappUrl('Hello RK Brush Works, I have an enquiry.')}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-slate-700 transition hover:text-brand"
            >
              <MessageCircle className="h-4 w-4 text-success" />
              WhatsApp ({SITE_CONFIG.phone})
            </a>
          </div>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold text-ink">Products</h4>
          <ul className="space-y-2.5 text-sm font-medium text-slate-700">
            {CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <Link
                  to={`/products?category=${encodeURIComponent(cat.id)}`}
                  className="transition hover:text-brand"
                >
                  {cat.id}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold text-ink">Industries</h4>
          <ul className="space-y-2.5 text-sm font-medium text-slate-700">
            {FOOTER_INDUSTRIES.map((industry) => (
              <li key={industry}>
                <Link
                  to={`/products?industry=${encodeURIComponent(industry)}`}
                  className="transition hover:text-brand"
                >
                  {industry}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/industries" className="font-semibold text-brand hover:underline">
                All industries →
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold text-ink">Quick Links</h4>
          <ul className="space-y-2.5 text-sm font-medium text-slate-700">
            <li>
              <Link to="/" className="transition hover:text-brand">
                Home
              </Link>
            </li>
            <li>
              <Link to="/products" className="transition hover:text-brand">
                All Products
              </Link>
            </li>
            <li>
              <Link to="/applications" className="transition hover:text-brand">
                Applications
              </Link>
            </li>
            <li>
              <Link to="/compare" className="transition hover:text-brand">
                Compare Products
              </Link>
            </li>
            <li>
              <Link to="/about" className="transition hover:text-brand">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="transition hover:text-brand">
                Contact &amp; Quote
              </Link>
            </li>
            <li>
              {user?.isAdminVerified ? (
                <Link to="/admin" className="transition hover:text-brand">
                  Admin Portal
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => openLoginModal('/admin')}
                  className="text-left transition hover:text-brand"
                >
                  Admin Portal
                </button>
              )}
            </li>
            <li>
              <Link to="/privacy" className="transition hover:text-brand">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="transition hover:text-brand">
                Terms
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line py-5 text-center text-xs font-medium text-slate-600">
        © {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved.
      </div>
    </footer>
  );
}
