import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Check,
  FileDown,
  MessageCircle,
  Ruler,
  Scale,
  ZoomIn,
} from 'lucide-react';
import {
  getProductBySlug,
  getProductGallery,
  getRelatedProducts,
} from '../data/catalog';
import { SITE_CONFIG, whatsappUrl } from '../data/site';
import { useShop } from '../context/ShopContext';
import { ProductCard } from '../components/common/ProductCard';
import { ProductImage } from '../components/common/ProductImage';
import { QuoteForm } from '../components/common/QuoteForm';
import { RecentlyViewed } from '../components/common/RecentlyViewed';
import type { Product } from '../types';

function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setActiveIdx(0);
    setZoomPos(null);
  }, [images]);

  const currentSrc = images[activeIdx] ?? images[0];

  return (
    <div>
      <div
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setZoomPos({
            x: ((e.clientX - rect.left) / rect.width) * 100,
            y: ((e.clientY - rect.top) / rect.height) * 100,
          });
        }}
        onMouseLeave={() => setZoomPos(null)}
        className="relative aspect-square cursor-zoom-in overflow-hidden rounded-2xl border border-line bg-white shadow-sm"
      >
        <ProductImage
          src={currentSrc}
          alt={name}
          loading="eager"
          className="h-full w-full object-contain p-8"
        />
        {zoomPos && (
          <div
            className="absolute inset-0 bg-white bg-no-repeat"
            style={{
              backgroundImage: `url(${currentSrc})`,
              backgroundSize: '240%',
              backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
            }}
          />
        )}
        <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full border border-line bg-white/95 px-3 py-1 text-xs text-slate-600">
          <ZoomIn className="h-3 w-3" /> Hover to zoom
        </span>
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex gap-3">
          {images.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`View image ${idx + 1}`}
              className={`h-20 w-20 overflow-hidden rounded-xl border-2 bg-surface transition ${
                idx === activeIdx
                  ? 'border-brand'
                  : 'border-line hover:border-slate-300'
              }`}
            >
              <ProductImage
                src={src}
                alt=""
                loading="lazy"
                className="h-full w-full object-contain p-2"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CustomCalculator({
  onApply,
}: {
  onApply: (summary: string) => void;
}) {
  const [dims, setDims] = useState({ length: '', od: '', id: '', qty: '' });
  const isReady = Boolean(dims.length.trim() && dims.od.trim());

  const inputClass =
    'w-full h-11 px-3 rounded-xl border border-line bg-white text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15';

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <h3 className="inline-flex items-center gap-2 font-semibold text-ink">
        <Ruler className="h-4 w-4 text-brand" /> Custom manufacturing calculator
      </h3>
      <p className="mt-1 text-sm font-medium text-slate-600">
        Enter your dimensions in mm and we will pre-fill a specific quote request.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <input
          className={inputClass}
          inputMode="numeric"
          placeholder="Length (mm)"
          aria-label="Length in mm"
          value={dims.length}
          onChange={(e) => setDims({ ...dims, length: e.target.value })}
        />
        <input
          className={inputClass}
          inputMode="numeric"
          placeholder="Outer dia (mm)"
          aria-label="Outer diameter in mm"
          value={dims.od}
          onChange={(e) => setDims({ ...dims, od: e.target.value })}
        />
        <input
          className={inputClass}
          inputMode="numeric"
          placeholder="Bore / ID (mm)"
          aria-label="Bore or inner diameter in mm"
          value={dims.id}
          onChange={(e) => setDims({ ...dims, id: e.target.value })}
        />
        <input
          className={inputClass}
          inputMode="numeric"
          placeholder="Quantity"
          aria-label="Quantity"
          value={dims.qty}
          onChange={(e) => setDims({ ...dims, qty: e.target.value })}
        />
      </div>

      <button
        type="button"
        disabled={!isReady}
        onClick={() =>
          onApply(
            `Custom specification: Length ${dims.length} mm, OD ${dims.od} mm${
              dims.id ? `, ID ${dims.id} mm` : ''
            }${dims.qty ? `, Quantity ${dims.qty}` : ''}.`,
          )
        }
        className="mt-4 h-11 rounded-xl bg-brand px-6 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-40"
      >
        Request specific quote
      </button>
    </div>
  );
}

async function downloadBrochure(product: Product) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF();
  let y = 20;

  const writeLine = (text: string, size = 11, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, 175) as string[];
    lines.forEach((line) => {
      doc.text(line, 18, y);
      y += size * 0.5 + 2;
    });
  };

  doc.setTextColor(15, 98, 254);
  writeLine('R. K. BRUSH WORKS', 18, true);
  doc.setTextColor(71, 85, 105);
  writeLine(SITE_CONFIG.tagline, 10);
  y += 6;

  doc.setTextColor(31, 41, 55);
  writeLine(product.name, 16, true);
  doc.setTextColor(15, 98, 254);
  writeLine(`${product.category} · ${product.industry}`, 10, true);
  y += 4;

  doc.setTextColor(51, 65, 85);
  writeLine(product.description);
  y += 4;

  const rows: [string, string][] = [
    ['Industry', product.industry],
    ['Material', product.material.join(', ')],
    ['Sizes', product.sizes.join('; ')],
    ['Colors', product.colors.join(', ')],
    ['Shape', product.shape],
    ['Applications', product.applications.join(', ')],
    ['Machine compatibility', product.machine.join(', ')],
    ['Customization', product.custom ? 'Available' : 'Standard only'],
  ];

  rows.forEach(([label, val]) => writeLine(`${label}: ${val}`));
  y += 4;

  doc.setTextColor(31, 41, 55);
  writeLine('Features', 12, true);
  doc.setTextColor(51, 65, 85);
  product.features.forEach((feat) => writeLine(`- ${feat}`));
  y += 6;

  doc.setTextColor(15, 98, 254);
  writeLine(`Contact: ${SITE_CONFIG.email} | ${SITE_CONFIG.phone}`, 10, true);
  doc.save(`${product.slug}-brochure.pdf`);
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-4 border-b border-line py-3 text-sm last:border-b-0">
      <dt className="font-semibold text-slate-700">{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  );
}

function FeatureListCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
      <h3 className="mb-3 font-semibold text-ink">{title}</h3>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-sm text-slate-600">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProductDetailPage() {
  const { slug = '' } = useParams();
  const product = getProductBySlug(slug);
  const { addRecent, toggleCompare, compare } = useShop();
  const [customMessage, setCustomMessage] = useState('');

  useEffect(() => {
    if (product) addRecent(product.slug);
  }, [product, addRecent]);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <h1 className="text-3xl font-bold text-ink">Product not found</h1>
        <p className="mt-3 text-slate-600">
          The requested brush specification could not be found in our catalogue.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand px-6 text-sm font-semibold text-white transition hover:bg-brand-hover"
        >
          Browse all products
        </Link>
      </div>
    );
  }

  const gallery = getProductGallery(product);
  const related = getRelatedProducts(product);
  const isCompared = compare.includes(product.slug);

  function handleApplyCustom(summary: string) {
    setCustomMessage(summary);
    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="bg-white pb-20 lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 pt-6 text-sm font-medium text-slate-600 sm:px-6">
        <Link to="/products" className="hover:text-brand">
          Catalogue
        </Link>{' '}
        /{' '}
        <Link
          to={`/products?industry=${encodeURIComponent(product.industry)}`}
          className="hover:text-brand"
        >
          {product.industry}
        </Link>{' '}
        / <span className="text-ink">{product.name}</span>
      </div>

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-8 sm:px-6 lg:grid-cols-2">
        <ProductGallery images={gallery} name={product.name} />

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-brand-soft px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-brand">
              {product.category}
            </span>
            <Link
              to={`/products?industry=${encodeURIComponent(product.industry)}`}
              className="inline-flex items-center rounded-full border border-line bg-surface px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-700 transition hover:border-brand hover:text-brand"
            >
              {product.industry}
            </Link>
          </div>

          <h1 className="mt-4 text-3xl font-bold text-ink sm:text-4xl">{product.name}</h1>
          <p className="mt-4 text-slate-600">{product.description}</p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {product.applications.map((app) => (
              <span
                key={app}
                className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-slate-600"
              >
                {app}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <a
              href="#quote"
              className="inline-flex h-12 items-center rounded-xl bg-brand px-6 font-semibold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-hover"
            >
              Request Quote
            </a>
            <a
              href={whatsappUrl(
                `Hello RK Brush Works, I'd like to enquire about ${product.name}.`,
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-success/40 bg-success/5 px-6 font-semibold text-[#15803d] transition hover:bg-success/10"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
            <button
              type="button"
              onClick={() => downloadBrochure(product)}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-line px-6 font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              <FileDown className="h-4 w-4" />
              Brochure
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(product.slug)}
              className={`inline-flex h-12 items-center gap-2 rounded-xl border px-6 font-semibold transition ${
                isCompared
                  ? 'border-brand bg-brand-soft text-brand'
                  : 'border-line text-ink hover:border-brand hover:text-brand'
              }`}
            >
              <Scale className="h-4 w-4" />
              {isCompared ? 'Added to compare' : 'Compare'}
            </button>
          </div>

          <dl className="mt-8 rounded-2xl border border-line bg-white px-5">
            <SpecRow label="Industry" value={product.industry} />
            <SpecRow label="Material" value={product.material.join(', ')} />
            <SpecRow label="Available sizes" value={product.sizes.join(' · ')} />
            <SpecRow label="Available colors" value={product.colors.join(', ')} />
            <SpecRow label="Shape" value={product.shape} />
            <SpecRow label="Machine fit" value={product.machine.join(', ')} />
            <SpecRow label="Industrial use" value={product.use} />
            <SpecRow label="Availability" value={product.availability} />
            <SpecRow
              label="Customization"
              value={product.custom ? 'Custom manufacturing available' : 'Standard only'}
            />
          </dl>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 pb-16 sm:px-6 md:grid-cols-2">
        <FeatureListCard title="Features" items={product.features} />
        <FeatureListCard title="Typical uses" items={product.uses} />
      </div>

      <section className="border-y border-line bg-surface py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2">
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
                Made to order
              </p>
              <h2 className="mt-3 text-3xl font-bold text-ink">Custom manufacturing</h2>
            </div>
            <p className="text-slate-600">
              Need a different size, filament gauge, core material or shaft bore? We manufacture
              this brush to your drawing or physical sample.
            </p>
            <CustomCalculator onApply={handleApplyCustom} />
          </div>

          <QuoteForm
            id="quote"
            product={product.name}
            defaultMessage={customMessage}
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="mb-8 text-3xl font-bold text-ink">Related products</h2>
        <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => (
            <ProductCard key={item.slug} product={item} />
          ))}
        </div>
      </section>

      <RecentlyViewed excludeSlug={product.slug} bgClass="bg-white" />

      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-white p-3 lg:hidden">
        <a
          href="#quote"
          className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-brand font-semibold text-white"
        >
          Request Quote
        </a>
        <a
          href={whatsappUrl(
            `Hello RK Brush Works, I'd like to enquire about ${product.name}.`,
          )}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp inquiry"
          className="grid h-11 w-11 place-items-center rounded-xl border border-success/40 text-[#15803d]"
        >
          <MessageCircle className="h-5 w-5" />
        </a>
      </div>
    </div>
  );
}
