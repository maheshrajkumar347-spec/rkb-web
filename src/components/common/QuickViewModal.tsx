import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import type { Product } from '../../types';
import { ProductImage } from './ProductImage';

interface QuickViewModalProps {
  product: Product;
  open: boolean;
  onClose: () => void;
}

function SpecRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-2 text-sm leading-relaxed">
      <span className="w-24 shrink-0 font-semibold text-slate-700">{label}</span>
      <span className="font-medium text-ink">{children}</span>
    </div>
  );
}

export function QuickViewModal({ product, open, onClose }: QuickViewModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`quickview-${product.slug}`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-line bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-3.5 right-3.5 z-10 grid h-9 w-9 place-items-center rounded-full border border-slate-300 bg-white text-slate-700 transition hover:border-brand hover:text-brand"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid sm:grid-cols-2">
          <div className="flex aspect-square items-center justify-center bg-white p-6">
            <ProductImage
              src={product.img}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-contain"
            />
          </div>

          <div className="flex flex-col p-6">
            <span className="text-xs font-bold uppercase tracking-wide text-brand">
              {product.category}
            </span>
            <h3 id={`quickview-${product.slug}`} className="mt-1 text-xl font-bold text-ink">
              {product.name}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{product.short}</p>

            <dl className="mt-4 space-y-2 border-t border-line pt-4">
              <SpecRow label="Material">{product.material.join(', ')}</SpecRow>
              <SpecRow label="Sizes">{product.sizes.join(' · ')}</SpecRow>
              <SpecRow label="Colors">{product.colors.join(', ')}</SpecRow>
              <SpecRow label="Industries">{product.industries.join(', ')}</SpecRow>
              <SpecRow label="Custom">{product.custom ? 'Made to order' : 'Standard only'}</SpecRow>
            </dl>

            <div className="mt-auto flex flex-wrap gap-2 pt-6">
              <Link
                to={`/products/${product.slug}`}
                onClick={onClose}
                className="inline-flex h-10 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover"
              >
                Full details
              </Link>
              <Link
                to={`/products/${product.slug}#quote`}
                onClick={onClose}
                className="inline-flex h-10 items-center rounded-xl border border-line bg-white px-5 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
              >
                Request quote
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
