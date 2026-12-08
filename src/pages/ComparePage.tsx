import { Link } from 'react-router-dom';
import { FileDown, Mail, Printer, Trash2, X } from 'lucide-react';
import { getProductBySlug } from '../data/catalog';
import { SITE_CONFIG } from '../data/site';
import { useShop } from '../context/ShopContext';
import { ProductImage } from '../components/common/ProductImage';
import type { Product } from '../types';

const COMPARE_ROWS: [string, (p: Product) => string][] = [
  ['Category', (p) => p.category],
  ['Industry', (p) => p.industry],
  ['Material', (p) => p.material.join(', ')],
  ['Sizes', (p) => p.sizes.join(' · ')],
  ['Colors', (p) => p.colors.join(', ')],
  ['Shape', (p) => p.shape],
  ['Applications', (p) => p.applications.join(', ')],
  ['Machine fit', (p) => p.machine.join(', ')],
  ['Advantages / Features', (p) => p.features.slice(0, 3).join('; ')],
  ['Customization', (p) => (p.custom ? 'Available (Made to order)' : 'Standard only')],
  ['Availability', (p) => p.availability],
];

async function exportComparisonPdf(products: Product[]) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const colWidth = (pageWidth - 24 - 36) / products.length;
  let y = 18;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(15, 98, 254);
  doc.text(`${SITE_CONFIG.name} — Product comparison`, 12, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(107, 114, 128);
  doc.text(
    `Generated ${new Date().toLocaleDateString('en-GB')} · ${products.length} products · ${SITE_CONFIG.email} · ${SITE_CONFIG.phone}`,
    12,
    y + 6,
  );
  doc.setTextColor(31, 41, 55);
  y += 14;

  const drawCellText = (
    text: string,
    x: number,
    top: number,
    width: number,
    fontSize = 8,
    bold = false,
  ) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text || '—', width - 4) as string[];
    lines.forEach((line, idx) => doc.text(line, x + 2, top + 4.5 + idx * 3.8));
  };

  const drawRow = (label: string, values: string[], highlight = false) => {
    const lineCounts = values.map(
      (v) => (doc.splitTextToSize(v || '—', colWidth - 4) as string[]).length,
    );
    const maxLines = Math.max(...lineCounts, 1);
    const rowHeight = Math.max(8, maxLines * 3.8 + 4);

    if (y + rowHeight > pageHeight - 12) {
      doc.addPage();
      y = 16;
    }

    doc.setDrawColor(229, 231, 235);
    doc.rect(12, y, pageWidth - 24, rowHeight);

    if (highlight) {
      doc.setFillColor(234, 244, 255);
      doc.rect(12, y, 36, rowHeight, 'F');
    }

    drawCellText(label, 12, y, 36, 8, true);

    values.forEach((val, idx) => {
      const x = 48 + idx * colWidth;
      doc.line(x, y, x, y + rowHeight);
      drawCellText(val, x, y, colWidth, 8, highlight);
    });

    y += rowHeight;
  };

  drawRow(
    'Product',
    products.map((p) => p.name),
    true,
  );
  COMPARE_ROWS.forEach(([label, getter]) => {
    drawRow(
      label,
      products.map((p) => getter(p)),
    );
  });

  doc.save('rk-brush-works-comparison.pdf');
}

export function ComparePage() {
  const { compare, toggleCompare, clearCompare } = useShop();
  const products = compare
    .map((slug) => getProductBySlug(slug))
    .filter((p): p is Product => Boolean(p));

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 py-12 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
              Side by side
            </p>
            <h1 className="mt-3 text-4xl font-bold text-ink">Compare products</h1>
            <p className="mt-2 text-slate-600">
              Differences between the selected brushes are highlighted in light blue.
            </p>
          </div>

          {products.length > 0 && (
            <div className="no-print flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
              >
                <Printer className="h-4 w-4" /> Print
              </button>
              <button
                type="button"
                onClick={() => exportComparisonPdf(products)}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover"
              >
                <FileDown className="h-4 w-4" /> Export as PDF
              </button>
              <button
                type="button"
                onClick={clearCompare}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-medium text-slate-600 transition hover:border-red-300 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" /> Clear all
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-14 text-center">
            <p className="font-medium text-ink">No products selected yet</p>
            <p className="mt-1 text-sm font-medium text-slate-600">
              Browse the catalogue and tap the compare icon on up to 4 products.
            </p>
            <Link
              to="/products"
              className="mt-5 inline-flex h-11 items-center rounded-xl bg-brand px-6 font-semibold text-white transition hover:bg-brand-hover"
            >
              Browse the catalogue
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-line shadow-sm">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="bg-surface">
                  <th className="w-44 p-4 text-left text-xs font-bold uppercase tracking-wider text-slate-700">
                    Specification
                  </th>
                  {products.map((product) => (
                    <th
                      key={product.slug}
                      className="border-l border-line p-4 text-left align-top font-normal"
                    >
                      <button
                        type="button"
                        aria-label={`Remove ${product.name}`}
                        onClick={() => toggleCompare(product.slug)}
                        className="no-print float-right grid h-7 w-7 place-items-center rounded-full text-slate-600 transition hover:bg-white hover:text-ink"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      <Link to={`/products/${product.slug}`} className="block">
                        <ProductImage
                          src={product.img}
                          alt={product.name}
                          loading="lazy"
                          className="h-28 w-28 rounded-xl border border-line bg-white object-contain p-2"
                        />
                        <span className="mt-3 block font-semibold text-ink transition-colors hover:text-brand">
                          {product.name}
                        </span>
                      </Link>
                      <Link
                        to={`/products/${product.slug}#quote`}
                        className="no-print mt-2 inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-white transition hover:bg-brand-hover"
                      >
                        <Mail className="h-3.5 w-3.5" /> Request quote
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map(([label, getter]) => {
                  const values = products.map((p) => getter(p));
                  const hasDifference = new Set(values).size > 1;
                  return (
                    <tr key={label} className="border-t border-line">
                      <th className="bg-surface p-4 text-left font-semibold text-ink">
                        {label}
                      </th>
                      {products.map((product, idx) => (
                        <td
                          key={product.slug}
                          className={`border-l border-line p-4 align-top text-slate-700 ${
                            hasDifference ? 'bg-brand-soft/40' : ''
                          }`}
                        >
                          {values[idx]}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
