import rawBrushesData from './brushes.json';
import type {
  BrushCategory,
  CategoryInfo,
  FilterGroup,
  FilterState,
  IndustryInfo,
  Product,
  RawBrushEntry,
  SortOption,
} from '../types';

export const IMAGES = {
  logo: '/images/rkb-seal-logo.jpg',
  cyl: '/images/cyl.png',
  end: '/images/end.png',
  roller: '/images/roller.png',
  strip: '/images/strip.png',
  sweeper: '/images/sweeper.png',
  tube: '/images/tube.png',
  coir: '/images/coir.png',
  wheel: '/images/wheel.png',
  spiral: '/images/spiral.png',
  hand: '/images/hand.png',
  orange: '/images/orange.png',
  floor: '/images/floor.png',
} as const;

interface CategoryDefaults {
  shape: string;
  machine: string[];
  use: string;
  features: string[];
  uses: string[];
}

const CATEGORY_DEFAULTS: Record<BrushCategory, CategoryDefaults> = {
  'Cylindrical & Roller Brushes': {
    shape: 'Cylindrical',
    machine: ['Conveyor lines', 'Washing machines', 'CTP & sweeping machines'],
    use: 'Continuous machine duty',
    features: [
      'Uniform filament density for even contact',
      'Balanced for smooth rotation',
      'Custom core and shaft bore',
      'Resistant to water and chemicals',
    ],
    uses: ['Automated line washing', 'Belt & roller maintenance', 'Continuous rotary brushing'],
  },
  'Disc & Sweeper Brushes': {
    shape: 'Disc',
    machine: ['Road sweepers', 'Floor scrubbers', 'Buffing machines'],
    use: 'Heavy outdoor and indoor duty',
    features: [
      'Fits OEM hub patterns',
      'Tufted for even wear',
      'Replaceable bristle sections',
      'Re-bristling service available',
    ],
    uses: ['Curb & floor scrubbing', 'Precision rotary buffing', 'Debris sweeping'],
  },
  'Wire End & Cup Brushes': {
    shape: 'End / Cup',
    machine: ['Electric drill', 'Die grinder', 'Bench grinder'],
    use: 'Precision surface preparation',
    features: [
      'Crimped wire for flexible cleaning',
      'Hardened shank, ready to mount',
      'Wire-bound tuft for long life',
      'Range of wire gauges',
    ],
    uses: ['Recessed corner prep', 'Seam & weld clean-up', 'Edge chamfering'],
  },
  'Wire Wheel Brushes': {
    shape: 'Wheel',
    machine: ['Bench grinder', 'Angle grinder', 'Polishing lathe'],
    use: 'Heavy-duty surface cleaning',
    features: [
      'Crimped wires with steady spring-back',
      'Metal hub with machined bore',
      'Balanced for high RPM',
      'Multiple row widths',
    ],
    uses: ['Oxide & scale stripping', 'Satin metal finishing', 'Foundry fettling'],
  },
  'Strip Brushes': {
    shape: 'Strip',
    machine: ['Conveyors', 'Doors and gates', 'Machine guards'],
    use: 'Sealing, guarding and cleaning',
    features: [
      'Cut to any length',
      'Aluminium or plastic channel backing',
      'Dense filament fill',
      'Mounting holes on request',
    ],
    uses: ['Enclosure & door gap sealing', 'Splash & chip guarding', 'Static charge dissipation'],
  },
  'Tube & Pipe Cleaning Brushes': {
    shape: 'Twisted wire',
    machine: ['Hand use', 'Power drill', 'Rod extension'],
    use: 'Internal cleaning',
    features: [
      'Twisted stainless steel stem',
      'Loop or threaded end',
      'Fill matched to bore size',
      'Safe for most tube materials',
    ],
    uses: ['Heat-exchanger & boiler bore maintenance', 'Glassware & bottle washing', 'Process pipe scrubbing'],
  },
  'Spiral Brushes': {
    shape: 'Spiral',
    machine: ['Roller shafts', 'Cleaning lines', 'Solar cleaners'],
    use: 'High-speed rotary cleaning',
    features: [
      'Continuous helical fill',
      'Moves material along the shaft',
      'Cut to length',
      'Core and filament are customisable',
    ],
    uses: ['High-RPM rotary wiping', 'Solar & panel dry/wet cleaning', 'Helical debris transport'],
  },
  'Hand & Block Brushes': {
    shape: 'Block / Handle',
    machine: ['Hand use'],
    use: 'Manual maintenance',
    features: [
      'Wooden or plastic body',
      'Firmly set bristles',
      'Comfortable grip',
      'Bulk supply for dealers',
    ],
    uses: ['Shop-floor deck scrubbing', 'Bench & die cleaning', 'Manual surface dusting'],
  },
};

const INDUSTRY_DESCRIPTIONS: Record<string, string> = {
  'Customize': 'Made-to-order brushes built to your drawing, bore, trim height, and fill material across any custom or multi-industry requirement.',
  'Scarpping industry': 'Heavy-duty scrapper strip brushes engineered for material wiping and continuous surface scraping.',
  'Industry buffing': 'Abrasive filament disc and wheel brushes for controlled surface buffing, satin finishing, and deburring.',
  'Gun industry': 'Precision shaft-mounted nylon barrel brushes for bore finishing and residue cleaning.',
  'Glass industry': 'Soft nylon pipe and ampoule brushes designed for scratch-free glass tube, vial, and ampoule washing.',
  'Printing industry': 'Offset CTP plate processor cleaning and developer scrubbing roller brushes.',
  'Pipe industry': 'Twisted-wire internal pipe cleaning and descaling brushes for stainless and process piping.',
  'Cattle industry': 'Durable polypropylene and nylon channel brushes designed for goat and livestock grooming.',
  'Boiler industry': 'High-temperature SS/MS wire and gun boiler cleaning brushes for fire-tube soot and scale removal.',
  'Fly ash industry': 'Heavy-duty wire, nylon, and PP channel brushes for fly ash handling, ESP clean-up, and dust control.',
  'Aqua drinking industry': 'Precision outer-wall washing rollers built for 20-liter drinking water jars.',
  'Vegetables industry': 'Food-grade nylon peeling and root-crop washing roller brushes.',
  'Bottle industry': 'Coir and nylon twisted-wire brushes sized for beverage, goli soda, and commercial bottle washing.',
  'Pharma industry': 'Pharmaceutical-grade bottle, blister tooling, capsule dedusting, and vessel cleaning brushes.',
  'Conveyor industry': 'Continuous rotary conveyor belt cleaning rollers for carryback removal.',
  'Milk agro industry': 'Sanitary high-density nylon brushes shaped for dairy milk can scrubbing.',
  'Road cleaning industry': 'High-wear PP and steel wire side sweeper disc brushes for road cleaning machines.',
  'Solar industry': 'Gentle helical spiral nylon rollers for dry and wet solar PV module cleaning.',
  'Drinking & packaging industry': 'Long-reach inner jar scrubbing brushes for 20-liter drinking water containers.',
  'Construction industry': 'Stainless steel tine road-tester texturing brushes for concrete curing and surface grooving.',
  'Packaging industry': 'Nylon rotary roller brushes for carton pressing, film guiding, and packaging line cleaning.',
  'Cleaning industry': 'Crimped SS wire end brushes and natural hand coir brushes for workshop and general maintenance.',
  'Fruits / Conveyor industry': 'Soft-touch fruit washing and waxing conveyor roller brushes.',
  'Food packaging industry': 'Compact nylon round brushes for food packaging guideways and label press-down.',
};

export function normalizeBrushName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function normalizeIndustry(industry: string): string {
  const cleaned = industry.trim();
  if (!cleaned || /^customize/i.test(cleaned) || /^all\s+industry/i.test(cleaned)) {
    return 'Customize';
  }
  return cleaned;
}

export function dedupeStrings(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of values) {
    const clean = raw.trim();
    const key = clean.toLowerCase();
    if (clean && !seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
}

function buildCatalog(): { brushes: Product[]; industries: string[] } {
  const rawList = rawBrushesData as RawBrushEntry[];

  // First pass: collect every canonical industry present in the dataset
  const industrySet = new Set<string>();
  for (const item of rawList) {
    if (item.excluded) continue;
    const normName = normalizeBrushName(item.name);
    if (/\bremove\b/i.test(normName) || /\bduplicate\b/i.test(normName)) continue;
    industrySet.add(normalizeIndustry(item.industry));
  }
  const allCanonicalIndustries = [...industrySet];

  // Second pass: deduplicate and build normalized products
  const seenKeys = new Set<string>();
  const seenSlugs = new Set<string>();
  const seenImages = new Set<string>();
  const normalized: Product[] = [];

  for (const item of rawList) {
    if (item.excluded) continue;
    const normName = normalizeBrushName(item.name);
    if (/\bremove\b/i.test(normName) || /\bduplicate\b/i.test(normName)) continue;

    const canonicalIndustry = normalizeIndustry(item.industry);
    const isMutual = Boolean(item.mutualAllIndustries);
    const dedupeKey = `${normName}::${isMutual ? 'all' : canonicalIndustry.toLowerCase()}`;
    if (seenKeys.has(dedupeKey) || seenSlugs.has(item.slug)) continue;
    if (seenImages.has(item.image)) continue;

    seenKeys.add(dedupeKey);
    seenSlugs.add(item.slug);
    seenImages.add(item.image);

    const defaults = CATEGORY_DEFAULTS[item.category];
    const material = dedupeStrings(item.material);
    const colors = dedupeStrings(item.colors);
    const sizes = dedupeStrings(item.sizes);
    const applications = dedupeStrings(item.applications);
    const sizeClass = dedupeStrings(item.sizeClass);
    const assignedIndustries = isMutual ? [...allCanonicalIndustries] : [canonicalIndustry];
    const displayIndustry = isMutual ? 'All Industries (Mutual)' : canonicalIndustry;

    const short =
      item.short ||
      `${material.join(' / ')} ${item.category.toLowerCase().replace(/ brushes$/, '')} brush for ${applications.join(' and ').toLowerCase()} (${displayIndustry}).`;

    const description = isMutual
      ? `${item.name} from RK Brush Works is manufactured in ${material.join(' / ')} (${colors.join(', ')}) and engineered as a universal-fit brush across all industries — including Pharma, Fly ash, Boiler, Bottle, Food packaging, Printing, Solar, Road cleaning, and Custom machinery.`
      : `${item.name} from RK Brush Works is manufactured in ${material.join(' / ')} and supplied in ${colors.join(', ')}. Built specifically for ${applications.join(', ').toLowerCase()} in the ${canonicalIndustry} sector. Available in standard dimensions or customized to your drawing, with bulk supply and pan-India dispatch.`;

    normalized.push({
      slug: item.slug,
      name: item.name,
      normalizedName: normName,
      category: item.category,
      img: item.image,
      short,
      description,
      material,
      colors,
      sizes,
      applications,
      industry: displayIndustry,
      industries: assignedIndustries,
      mutualAllIndustries: isMutual,
      sizeClass,
      shape: defaults.shape,
      machine: defaults.machine,
      use: defaults.use,
      type:
        isMutual || canonicalIndustry === 'Customize'
          ? 'Custom / Universal Fit'
          : 'Industry Standard / Custom',
      custom: true,
      availability: 'In Stock',
      priceBand: 'On request',
      features: defaults.features,
      uses: defaults.uses,
      featured: Boolean(item.featured),
      popular: Boolean(item.popular),
      best: Boolean(item.best),
      isNew: Boolean(item.isNew),
      order: item.order,
    });
  }

  return { brushes: normalized, industries: allCanonicalIndustries };
}

const built = buildCatalog();

/** Single normalized, deduplicated source of truth for all brushes */
export const CATALOG_BRUSHES: Product[] = built.brushes;
export const PRODUCTS: Product[] = CATALOG_BRUSHES;
export const ALL_INDUSTRY_NAMES: string[] = built.industries;

/** Category metadata using distinct representative brush images */
export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'Cylindrical & Roller Brushes',
    img: '/images/brushes/shaft-mounted-cylindrical-roller-brush.jpg',
    blurb: 'Nylon, PP and abrasive rollers for CTP processors, conveyors, peeling and street sweeping.',
  },
  {
    id: 'Disc & Sweeper Brushes',
    img: '/images/brushes/road-sweeper-side-brush.jpg',
    blurb: 'Side-sweeper, buffing, and round rotary disc brushes fitted to your machine hub.',
  },
  {
    id: 'Wire End & Cup Brushes',
    img: '/images/brushes/wire-end-brush.jpg',
    blurb: 'Shank-mounted stainless and steel wire end brushes for drills and die grinders.',
  },
  {
    id: 'Wire Wheel Brushes',
    img: '/images/brushes/wheel-wire-brush.jpg',
    blurb: 'Crimped and circular wire wheels for rust, scale and weld cleaning.',
  },
  {
    id: 'Strip Brushes',
    img: '/images/brushes/dense-blue-tuft-block-strip-brush.jpg',
    blurb: 'Block, channel, scrapper, door seal, fly ash and brass wire strips cut to your length.',
  },
  {
    id: 'Tube & Pipe Cleaning Brushes',
    img: '/images/brushes/gun-boiler-cleaning-brush.jpg',
    blurb: 'Twisted-wire brushes for boiler tubes, ampoules, bottles, jars and condensers.',
  },
  {
    id: 'Spiral Brushes',
    img: '/images/brushes/solar-panel-cleaning-brush.jpg',
    blurb: 'Continuous helical spiral nylon brushes for solar panels and rotary cleaning.',
  },
  {
    id: 'Hand & Block Brushes',
    img: '/images/brushes/wooden-coir-brush-oval-shape.jpg',
    blurb: 'Coir, nylon, wire and PVC block brushes for workshop and industrial maintenance.',
  },
];

export function getBrushesByIndustry(industry: string): Product[] {
  const target = normalizeIndustry(industry);
  return CATALOG_BRUSHES.filter((b) => b.industries.includes(target));
}

/** Dynamically compute industries and exact counts from CATALOG_BRUSHES */
export function getIndustriesWithCounts(): IndustryInfo[] {
  return ALL_INDUSTRY_NAMES.map((name) => {
    const brushes = getBrushesByIndustry(name);
    return {
      name,
      count: brushes.length,
      suggest: dedupeStrings(brushes.map((b) => b.name)).slice(0, 3),
      description:
        INDUSTRY_DESCRIPTIONS[name] ??
        `Custom and standard industrial brushes engineered for ${name}.`,
    };
  }).sort((a, b) => {
    if (a.name === 'Customize') return 1;
    if (b.name === 'Customize') return -1;
    return b.count - a.count || a.name.localeCompare(b.name);
  });
}

export const INDUSTRIES: IndustryInfo[] = getIndustriesWithCounts();

export function getProductBySlug(slug: string): Product | undefined {
  return CATALOG_BRUSHES.find((p) => p.slug === slug);
}

export function getCategoryCount(category: BrushCategory): number {
  return CATALOG_BRUSHES.filter((p) => p.category === category).length;
}

export function getProductGallery(product: Product): string[] {
  return [product.img];
}

export function getRelatedProducts(product: Product): Product[] {
  const sameIndustry = CATALOG_BRUSHES.filter(
    (p) =>
      p.slug !== product.slug &&
      p.industries.some((ind) => product.industries.includes(ind)),
  );
  const sameCategory = CATALOG_BRUSHES.filter(
    (p) =>
      p.slug !== product.slug &&
      p.category === product.category &&
      !sameIndustry.some((s) => s.slug === p.slug),
  );
  return [...sameIndustry, ...sameCategory].slice(0, 4);
}

export const FILTER_GROUPS: FilterGroup[] = [
  { key: 'industry', label: 'Industry', get: (p) => p.industries },
  { key: 'category', label: 'Brush Type', get: (p) => [p.category] },
  { key: 'application', label: 'Application', get: (p) => p.applications },
  { key: 'material', label: 'Material', get: (p) => p.material },
  { key: 'size', label: 'Size', get: (p) => p.sizeClass },
  { key: 'color', label: 'Color', get: (p) => p.colors },
  { key: 'shape', label: 'Shape', get: (p) => [p.shape] },
  { key: 'machine', label: 'Machine Compatibility', get: (p) => p.machine },
  { key: 'use', label: 'Industrial Use', get: (p) => [p.use] },
  { key: 'type', label: 'Custom / Standard', get: (p) => [p.type] },
  { key: 'availability', label: 'Availability', get: (p) => [p.availability] },
];

export function getFilterCounts(group: FilterGroup): [string, number][] {
  const counts = new Map<string, number>();
  CATALOG_BRUSHES.forEach((p) => {
    group.get(p).forEach((value) => {
      counts.set(value, (counts.get(value) || 0) + 1);
    });
  });
  return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

export function searchProducts(query: string, limit = 6): Product[] {
  const term = query.trim().toLowerCase();
  if (!term) return [];
  return CATALOG_BRUSHES.filter((p) =>
    [p.name, p.category, p.industry, ...p.industries, ...p.material, ...p.applications]
      .join(' ')
      .toLowerCase()
      .includes(term),
  ).slice(0, limit);
}

export function filterAndSortProducts(
  filters: FilterState,
  query: string,
  sort: SortOption,
): Product[] {
  const term = query.trim().toLowerCase();
  const filtered = CATALOG_BRUSHES.filter((product) => {
    if (term) {
      const haystack = [
        product.name,
        product.category,
        product.industry,
        product.short,
        ...product.industries,
        ...product.material,
        ...product.applications,
        ...product.colors,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(term)) return false;
    }

    return FILTER_GROUPS.every((group) => {
      const selected = filters[group.key];
      if (!selected || selected.length === 0) return true;
      const values = group.get(product);
      return selected.some((item) => values.includes(item));
    });
  });

  const featureWeight = (p: Product) =>
    (p.featured ? 4 : 0) + (p.popular ? 2 : 0) + (p.best ? 1 : 0);

  if (sort === 'az') {
    return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  }
  if (sort === 'newest') {
    return [...filtered].sort((a, b) => b.order - a.order);
  }
  if (sort === 'popular') {
    return [...filtered].sort(
      (a, b) => Number(b.popular) - Number(a.popular) || b.order - a.order,
    );
  }
  return [...filtered].sort(
    (a, b) => featureWeight(b) - featureWeight(a) || b.order - a.order,
  );
}

export function getApplicationCounts(): [string, number][] {
  const counts = new Map<string, number>();
  CATALOG_BRUSHES.forEach((p) => {
    p.applications.forEach((app) => {
      counts.set(app, (counts.get(app) || 0) + 1);
    });
  });
  return [...counts.entries()].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
  );
}
