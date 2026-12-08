import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Cog,
  Factory,
  Layers,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { CATALOG_BRUSHES, CATEGORIES, INDUSTRIES } from '../data/catalog';
import { whatsappUrl } from '../data/site';
import { ProductImage } from '../components/common/ProductImage';

const FILAMENT_MATERIALS = [
  {
    name: 'Nylon (PA6 / PA66 / PA612)',
    detail: 'High recovery, chemical resistance and gentle surface contact for glass, pharma and food lines.',
  },
  {
    name: 'Polypropylene (PP)',
    detail: 'Moisture-resistant, stiff filament ideal for street sweepers, conveyor cleaning and wet scrubbing.',
  },
  {
    name: 'Brass Wire',
    detail: 'Non-sparking soft metallic bristle for light rust removal, brass/aluminium polishing and antistatic strips.',
  },
  {
    name: 'Stainless Steel (SS) Wire',
    detail: 'Corrosion-resistant crimped wire for weld cleaning, boiler tubes and chemical plants.',
  },
  {
    name: 'Mild Steel (MS) Wire',
    detail: 'Aggressive heavy-duty wire for foundry casting clean-up, descaling and construction prep.',
  },
  {
    name: 'Coir & Natural Fibre',
    detail: 'Natural stiff fibre suited for floor blocks, brooms and agricultural dusting.',
  },
  {
    name: 'Abrasive Filaments',
    detail: 'Silicon-carbide or aluminium-oxide impregnated nylon for controlled deburring and surface finishing.',
  },
];

const CAPABILITIES = [
  {
    icon: Cog,
    title: 'Custom Engineered Solutions',
    desc: 'Every brush can be manufactured to your drawing, shaft bore, keyway, outer diameter, trim height and filament density.',
  },
  {
    icon: RefreshCw,
    title: 'Brush Re-Bristling Service',
    desc: 'Send worn cylindrical rollers or scrubber disc cores for cost-effective re-bristling instead of full core replacement.',
  },
  {
    icon: ShieldCheck,
    title: 'Consistent Batch Quality',
    desc: 'Balanced cores and uniform tufting ensure vibration-free rotation on high-speed automated machinery.',
  },
  {
    icon: Truck,
    title: 'OEM & Nationwide Dispatch',
    desc: 'Supporting OEM machine builders, plant maintenance teams, dealers and exporters across India.',
  },
];

export function AboutPage() {
  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            About RK Brush Works
          </p>
          <h1 className="mt-3 text-4xl font-bold text-ink sm:text-5xl">
            Precision industrial &amp;{' '}
            <span className="text-brand">customized brush manufacturing</span>
          </h1>
          <p className="mt-4 max-w-3xl text-slate-600">
            We are industrial brush manufacturers supplying standard and made-to-order brushes
            across pharmaceutical, food &amp; dairy processing, glass washing, solar, boiler
            cleaning, fly ash handling, printing (including CTP plate processors), metal
            processing, conveyor cleaning, street sweeping, textile, leather, construction and
            custom industrial applications.
          </p>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-line bg-surface p-6">
          <div className="overflow-hidden rounded-2xl border border-line bg-white p-6">
            <ProductImage
              src="/images/brushes/conveyor-brush.jpg"
              alt="Industrial conveyor roller brush manufactured by RK Brush Works"
              loading="lazy"
              className="aspect-[4/3] w-full object-contain"
            />
          </div>
          <dl className="mt-6 grid grid-cols-3 gap-4 rounded-2xl border border-line bg-white p-4 text-center">
            <div>
              <dt className="font-heading text-2xl font-bold text-brand">
                {CATALOG_BRUSHES.length}
              </dt>
              <dd className="text-xs font-medium text-slate-600">Catalogue Brushes</dd>
            </div>
            <div>
              <dt className="font-heading text-2xl font-bold text-brand">{CATEGORIES.length}</dt>
              <dd className="text-xs font-medium text-slate-600">Brush Families</dd>
            </div>
            <div>
              <dt className="font-heading text-2xl font-bold text-brand">{INDUSTRIES.length}</dt>
              <dd className="text-xs font-medium text-slate-600">Industries Served</dd>
            </div>
          </dl>
        </div>

        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand">
            <Factory className="h-3.5 w-3.5" /> Built to party specification
          </div>
          <h2 className="text-3xl font-bold text-ink">
            Custom engineered for your machine and process
          </h2>
          <p className="text-slate-600">
            Standard off-the-shelf brushes rarely match specialized production lines. Our
            manufacturing team builds brushes directly from your CAD drawing, dimensional sketch
            or physical sample — matching core material, shaft bore, bristle gauge, trim length
            and colour coding.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            {CAPABILITIES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl border border-line bg-white p-4 shadow-sm transition hover:border-brand/50 hover:shadow-md"
              >
                <Icon className="h-5 w-5 text-brand" />
                <h3 className="mt-2.5 text-sm font-semibold text-ink">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
              Fill Materials
            </p>
            <h2 className="mt-2 text-3xl font-bold text-ink">
              Filaments &amp; wires matched to your surface
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FILAMENT_MATERIALS.map((mat) => (
              <div
                key={mat.name}
                className="rounded-2xl border border-line bg-white p-5 shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-brand" />
                  <h3 className="font-semibold text-ink">{mat.name}</h3>
                </div>
                <p className="mt-2 text-sm text-slate-600">{mat.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-brand-border bg-brand-soft p-8 sm:p-10">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand">
              <BadgeCheck className="h-4 w-4" /> Custom &amp; Bulk Inquiries
            </span>
            <h2 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">
              Have a drawing or sample to quote?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Share your dimensions and application — we will recommend the ideal fill material
              and provide factory-direct pricing.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/contact"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 font-semibold text-white transition hover:bg-brand-hover"
            >
              Request Quote <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={whatsappUrl('Hello RK Brush Works, I would like to discuss a custom brush.')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center rounded-xl border border-line bg-white px-6 font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
