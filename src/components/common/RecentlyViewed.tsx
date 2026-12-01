import { getProductBySlug } from '../../data/catalog';
import { useShop } from '../../context/ShopContext';
import { ProductCard } from './ProductCard';
import { SectionHeader } from './SectionHeader';

interface RecentlyViewedProps {
  excludeSlug?: string;
  bgClass?: string;
}

export function RecentlyViewed({
  excludeSlug,
  bgClass = 'bg-surface',
}: RecentlyViewedProps) {
  const { recent } = useShop();
  const items = recent
    .filter((slug) => slug !== excludeSlug)
    .map((slug) => getProductBySlug(slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 4);

  if (items.length === 0) return null;

  return (
    <section className={`border-t border-line py-16 ${bgClass}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader kicker="Pick up where you left off" title="Recently viewed" />
        <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
