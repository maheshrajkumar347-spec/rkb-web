import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Eye, Scale } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import type { Product } from '../../types';
import { ProductImage } from './ProductImage';
import { QuickViewModal } from './QuickViewModal';

function CardSpec({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-2 text-[13px] leading-relaxed">
      <dt className="w-[84px] shrink-0 font-semibold text-slate-600">{label}</dt>
      <dd className="line-clamp-1 font-medium text-ink">{children}</dd>
    </div>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { compare, toggleCompare } = useShop();
  const [quickOpen, setQuickOpen] = useState(false);
  const isCompared = compare.includes(product.slug);

  return (
    <>
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/60 hover:shadow-xl">
        <Link
          to={`/products/${product.slug}`}
          className="relative block aspect-[4/3] overflow-hidden bg-white"
        >
          <ProductImage
            src={product.img}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <span className="absolute top-3 left-3 rounded-md border border-slate-200 bg-white/95 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-brand shadow-xs backdrop-blur">
            {product.category}
          </span>
          {(product.isNew || product.mutualAllIndustries) && (
            <span className="absolute top-3 right-3 rounded-md bg-brand px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
              {product.mutualAllIndustries ? 'ALL INDUSTRIES' : 'NEW'}
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col border-t border-line/70 p-5">
          <Link to={`/products/${product.slug}`}>
            <h3 className="line-clamp-2 min-h-[2.75rem] text-base font-bold leading-snug text-ink transition-colors group-hover:text-brand">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1.5 line-clamp-2 min-h-[2.6rem] text-sm font-normal text-slate-700">
            {product.short}
          </p>

          <dl className="mt-3 space-y-1.5 border-t border-line pt-3">
            <CardSpec label="Industry">{product.industry}</CardSpec>
            <CardSpec label="Applications">{product.applications.join(', ')}</CardSpec>
            <CardSpec label="Material">{product.material.join(', ')}</CardSpec>
            <CardSpec label="Sizes">{product.sizes.join(' · ')}</CardSpec>
          </dl>

          <div className="mt-auto flex items-center gap-2 pt-4">
            <Link
              to={`/products/${product.slug}#quote`}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-xl bg-brand text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              Request Quote <ArrowUpRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              aria-label={`Quick view ${product.name}`}
              title="Quick view"
              className="grid h-10 w-10 place-items-center rounded-xl border border-slate-300 text-slate-700 transition hover:border-brand hover:bg-brand-soft hover:text-brand"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(product.slug)}
              aria-pressed={isCompared}
              aria-label={`Compare ${product.name}`}
              title={isCompared ? 'Remove from compare' : 'Add to compare'}
              className={`grid h-10 w-10 place-items-center rounded-xl border transition ${
                isCompared
                  ? 'border-brand bg-brand text-white'
                  : 'border-slate-300 text-slate-700 hover:border-brand hover:bg-brand-soft hover:text-brand'
              }`}
            >
              <Scale className="h-4 w-4" />
            </button>
          </div>
        </div>
      </article>

      <QuickViewModal product={product} open={quickOpen} onClose={() => setQuickOpen(false)} />
    </>
  );
}
