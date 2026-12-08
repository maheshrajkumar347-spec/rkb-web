import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  Cog,
  Earth,
  Factory,
  Gauge,
  IndianRupee,
  Layers,
  MessageCircle,
  PackageCheck,
  RefreshCw,
  Ruler,
  Sparkles,
  Truck,
  Users,
} from 'lucide-react';
import {
  CATALOG_BRUSHES,
  CATEGORIES,
  getCategoryCount,
  IMAGES,
  INDUSTRIES,
} from '../data/catalog';
import { whatsappUrl } from '../data/site';
import { ProductCard } from '../components/common/ProductCard';
import { ProductImage } from '../components/common/ProductImage';
import { RecentlyViewed } from '../components/common/RecentlyViewed';
import { SectionHeader } from '../components/common/SectionHeader';
import type { Product } from '../types';

const ENGINEERING_PILLARS = [
  {
    icon: Ruler,
    title: 'Drawing & Sample Build',
    desc: 'Custom shaft bores, keyways, outer diameters and trim heights.',
  },
  {
    icon: Layers,
    title: '7 Filament & Wire Grades',
    desc: 'Nylon, PP, brass, SS, MS wire, coir and abrasive filaments.',
  },
  {
    icon: RefreshCw,
    title: 'Core Re-Bristling',
    desc: 'Refill worn roller and disc hubs at lower cost than full replacement.',
  },
  {
    icon: Gauge,
    title: 'Balanced High-RPM Cores',
    desc: 'Uniform tufting for smooth, vibration-free machine operation.',
  },
];

const HIGHLIGHT_TABS: {
  id: 'featured' | 'popular' | 'best' | 'new';
  label: string;
  filter: (p: Product) => boolean;
}[] = [
  { id: 'featured', label: 'Featured', filter: (p) => p.featured },
  { id: 'popular', label: 'Popular', filter: (p) => p.popular },
  { id: 'best', label: 'Best Sellers', filter: (p) => p.best },
  { id: 'new', label: 'New Arrivals', filter: (p) => p.isNew },
];

const WHY_US = [
  {
    icon: BadgeCheck,
    title: 'Consistent Batch Quality',
    desc: 'Controlled filament fill and tight dimensional tolerances.',
  },
  {
    icon: Cog,
    title: 'Application-Matched Design',
    desc: 'Engineered around your speed, chemical and surface load.',
  },
  {
    icon: Boxes,
    title: 'Bulk & Dealer Programmes',
    desc: 'Repeatable production runs for OEMs and distributors.',
  },
  {
    icon: PackageCheck,
    title: 'Reliable Lead Times',
    desc: 'Quick dispatch schedules to keep production lines running.',
  },
  {
    icon: Factory,
    title: 'OEM Manufacturing',
    desc: 'Private-label and drawing-based contract production.',
  },
  {
    icon: IndianRupee,
    title: 'Factory-Direct Pricing',
    desc: 'Competitive manufacturer rates for bulk and export buyers.',
  },
  {
    icon: Users,
    title: 'Technical Consultation',
    desc: 'Direct guidance on bristle gauge, density and fitment.',
  },
  {
    icon: Earth,
    title: 'Pan-India Logistics',
    desc: 'Nationwide supply to industrial clusters across India.',
  },
];

export function HomePage() {
  const [activeTab, setActiveTab] = useState<'featured' | 'popular' | 'best' | 'new'>('featured');
  const highlightedProducts = CATALOG_BRUSHES.filter(
    HIGHLIGHT_TABS.find((t) => t.id === activeTab)!.filter,
  ).slice(0, 4);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-white">
        <div className="pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full bg-brand-soft blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#EAF4FF]/70 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-soft px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand">
              <BadgeCheck className="h-3.5 w-3.5" />
              OEM · Custom · Bulk Supply
            </span>

            <h1 className="mt-6 text-4xl font-bold leading-[1.08] text-ink sm:text-5xl lg:text-[3.4rem]">
              Manufacturers of{' '}
              <span className="text-brand">Industrial &amp; Customized</span> Brushes
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600">
              We are industrial brush manufacturers. We manufacture all types of industrial,
              pharma, food processing, glass washing (bottles, tube, ampoule), solar panel
              cleaning brushes, boiler cleaning brushes, dairy industry brush, metal processing,
              conveyor cleaning, flyash industry, construction industries, leather industry,
              chemical industry, street sweeping, road texturing brush, textile industries, floor
              scrubber &amp; special purposes &amp; many more. We also make specially required by
              party as per their requirement.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-7 font-semibold text-white shadow-lg shadow-brand/20 transition-colors hover:bg-brand-hover"
              >
                Browse Products <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-line bg-white px-7 font-semibold text-ink transition hover:border-brand hover:bg-brand-soft/50 hover:text-brand"
              >
                Request Quote
              </Link>
            </div>

            <dl className="mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
              {[
                [CATALOG_BRUSHES.length, 'Unique Brushes'],
                [CATEGORIES.length, 'Categories'],
                [INDUSTRIES.length, 'Industries'],
              ].map(([count, label]) => (
                <div key={String(label)}>
                  <dt className="font-heading text-2xl font-bold text-brand">{count}</dt>
                  <dd className="text-xs font-medium text-slate-600">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="rounded-[2rem] border border-line bg-surface p-4 shadow-sm sm:p-6">
              <div className="overflow-hidden rounded-[1.5rem] border border-line bg-white">
                <ProductImage
                  src={IMAGES.cyl}
                  alt="Industrial cylindrical brush"
                  loading="eager"
                  className="aspect-square w-full object-contain p-6"
                />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {[
                  { src: '/images/brushes/ctp-plate-processor-brush.jpg', alt: 'CTP plate processor brush' },
                  { src: '/images/brushes/wheel-wire-brush.jpg', alt: 'Wheel wire brush' },
                  { src: '/images/brushes/scrapper-machine-brush.jpg', alt: 'Scrapper machine brush' },
                ].map((thumb) => (
                  <ProductImage
                    key={thumb.src}
                    src={thumb.src}
                    alt={thumb.alt}
                    loading="lazy"
                    className="aspect-square w-full rounded-xl border border-line bg-white object-contain p-2"
                  />
                ))}
              </div>
            </div>

            <div className="absolute -bottom-4 -left-2 inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2.5 shadow-lg sm:left-4">
              <Sparkles className="h-4 w-4 text-brand" />
              <span className="text-xs font-medium text-ink">Made to your drawing</span>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section
        id="about"
        className="scroll-mt-24 border-y border-line bg-surface py-20 lg:py-28"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2">
          <div className="relative">
            <div className="rounded-3xl border border-line bg-white p-6 shadow-sm">
              <ProductImage
                src="/images/brushes/conveyor-brush.jpg"
                alt="Industrial conveyor roller brush"
                loading="lazy"
                className="aspect-[4/3] w-full object-contain"
              />
            </div>
            <div className="absolute right-4 -bottom-5 inline-flex items-center gap-2.5 rounded-2xl border border-line bg-white px-4 py-3 shadow-lg">
              <Truck className="h-4 w-4 text-brand" />
              <span className="text-xs font-semibold text-ink">
                Custom builds &amp; re-bristling across India
              </span>
            </div>
          </div>

          <div>
            <SectionHeader
              kicker="About us"
              title="A custom brush manufacturer built around your application"
            />
            <p className="-mt-6 text-slate-600">
              RK Brush Works provides custom engineered brushes for virtually any application.
              Whatever your industry, our team develops and manufactures a brush that meets your
              specified criteria — from CTP plate processors and glass washing lines to boiler
              tube cleaning and fly ash handling.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {ENGINEERING_PILLARS.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="flex gap-3 rounded-2xl border border-line bg-white p-4 transition hover:border-brand/50 hover:shadow-md"
                >
                  <Icon className="mt-1 h-5 w-5 shrink-0 text-brand" />
                  <div>
                    <h3 className="text-sm font-semibold text-ink">{title}</h3>
                    <p className="text-sm leading-relaxed text-slate-700">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <Factory className="h-4 w-4 text-brand" />
                Domestic &amp; industrial brushes, made to order.
              </p>
              <Link
                to="/about"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
              >
                Learn more about us <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeader
            kicker="Product range"
            title="Brush categories"
            text="Every family in the RK Brush Works catalogue, from machine rollers to hand brushes."
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${encodeURIComponent(category.id)}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/60 hover:shadow-xl"
              >
                <div className="aspect-[4/3] overflow-hidden bg-white">
                  <ProductImage
                    src={category.img}
                    alt={category.id}
                    loading="lazy"
                    className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                </div>
                <div className="flex flex-1 flex-col border-t border-line p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold leading-snug text-ink transition-colors group-hover:text-brand">
                      {category.id}
                    </h3>
                    <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-600 transition-colors group-hover:text-brand" />
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-700">{category.blurb}</p>
                  <p className="mt-auto pt-3 text-xs font-semibold text-brand">
                    {getCategoryCount(category.id)} products
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Industrial Brush Products */}
      <section className="border-y border-line bg-surface py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeader kicker="Catalogue highlights" title="Products buyers ask for most" />

          <div role="tablist" className="-mt-4 mb-8 flex flex-wrap gap-2">
            {HIGHLIGHT_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`h-10 rounded-xl border px-5 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? 'border-brand bg-brand text-white shadow-sm shadow-brand/20'
                    : 'border-line bg-white text-slate-600 hover:border-brand hover:text-brand'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {highlightedProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/products"
              className="inline-flex h-11 items-center rounded-xl border border-line bg-white px-6 font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              View full catalogue ({CATALOG_BRUSHES.length} products)
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeader
            kicker="Why choose us"
            title="Built for manufacturers, dealers and exporters"
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_US.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl border border-line bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/60 hover:shadow-lg"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft">
                  <Icon className="h-5 w-5 text-brand" />
                </span>
                <h3 className="mt-4 text-[15px] font-semibold text-ink">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industries Served */}
      <section
        id="industries"
        className="scroll-mt-24 border-y border-line bg-surface py-20 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeader
            kicker="Industries served"
            title="Brushes for every production floor"
            text="Select an industry to view only the unique brushes engineered for it."
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {INDUSTRIES.map((industry) => (
              <Link
                key={industry.name}
                to={`/products?industry=${encodeURIComponent(industry.name)}`}
                className="group relative min-h-[138px] overflow-hidden rounded-2xl border border-line bg-white p-5 transition-all duration-300 hover:border-brand hover:bg-brand-soft/60 hover:shadow-md"
              >
                <h3 className="pr-6 font-semibold text-ink">{industry.name}</h3>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  {industry.count} {industry.count === 1 ? 'brush' : 'brushes'}
                </p>
                <ul className="mt-3 max-h-0 space-y-1 text-xs text-slate-600 opacity-0 transition-all duration-300 group-hover:max-h-24 group-hover:opacity-100">
                  {industry.suggest.map((item) => (
                    <li key={item} className="flex gap-1.5">
                      <span className="text-brand">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
                <ArrowRight className="absolute top-5 right-4 h-4 w-4 text-slate-500 transition-colors group-hover:text-brand" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recently Viewed */}
      <RecentlyViewed bgClass="bg-white" />

      {/* Quote CTA */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="rounded-3xl border border-brand-border bg-brand-soft px-6 py-12 text-center sm:px-12">
            <h2 className="text-3xl font-bold text-ink sm:text-4xl">
              Ready for industrial integration?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">
              Bulk orders, OEM specifications and nationwide logistics handled by our expert team.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/contact"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-7 font-semibold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-hover"
              >
                Send technical inquiry <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={whatsappUrl(
                  "Hello RK Brush Works, I'd like to discuss a bulk or OEM requirement.",
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-line bg-white px-7 font-semibold text-ink transition hover:border-brand hover:text-brand"
              >
                <MessageCircle className="h-4 w-4 text-success" /> WhatsApp us
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
