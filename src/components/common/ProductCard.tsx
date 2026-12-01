import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Eye, Scale } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import type { Product } from '../../types';
import { ProductImage } from './ProductImage';
import { QuickViewModal } from './QuickViewModal';

function CardSpec({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-2 text-xs leading-relaxed">
      <dt className="w-[78px] shrink-0 text-slate-400">{label}</dt>
      <dd className="line-clamp-1 text-slate-600">{children}</dd>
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
          <span className="absolute top-3 left-3 rounded-md border border-line bg-white/95 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-brand backdrop-blur">
            {product.category}
          </span>
          {product.isNew && (
            <span className="absolute top-3 right-3 rounded-md bg-brand px-2 py-1 text-[10px] font-semibold text-white">
              NEW
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col p-5">
          <Link to={`/products/${product.slug}`}>
            <h3 className="line-clamp-2 min-h-[2.6rem] text-[15px] font-semibold leading-snug text-ink transition-colors group-hover:text-brand">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1.5 line-clamp-2 min-h-[2.6rem] text-sm text-slate-500">
            {product.short}
          </p>

          <dl className="mt-3 space-y-1.5 border-t border-line pt-3">
            <CardSpec label="Applications">{product.applications.join(', ')}</CardSpec>
            <CardSpec label="Material">{product.material.join(', ')}</CardSpec>
            <CardSpec label="Sizes">{product.sizes.join(' · ')}</CardSpec>
            <CardSpec label="Industries">{product.industries.slice(0, 3).join(', ')}</CardSpec>
          </dl>

          <div className="mt-auto flex items-center gap-2 pt-4">
            <Link
              to={`/products/${product.slug}#quote`}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-xl bg-brand text-[13px] font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              Request Quote <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              aria-label={`Quick view ${product.name}`}
              title="Quick view"
              className="grid h-10 w-10 place-items-center rounded-xl border border-line text-slate-500 transition hover:border-brand hover:bg-brand-soft hover:text-brand"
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
                  : 'border-line text-slate-500 hover:border-brand hover:bg-brand-soft hover:text-brand'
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
