import { Link } from 'react-router-dom';
import { Scale, X } from 'lucide-react';
import { useShop } from '../../context/ShopContext';

export function CompareFloatingBar() {
  const { compare, clearCompare } = useShop();

  if (compare.length === 0) return null;

  return (
    <div className="no-print fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-line bg-white py-1.5 pr-1.5 pl-4 shadow-[0_8px_30px_rgba(17,24,39,0.14)] lg:bottom-4">
      <Scale className="h-4 w-4 text-brand" />
      <span className="text-sm font-medium text-ink">{compare.length} selected</span>
      <Link
        to="/compare"
        className="grid h-9 place-items-center rounded-full bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-hover"
      >
        Compare
      </Link>
      <button
        type="button"
        aria-label="Clear comparison"
        onClick={clearCompare}
        className="grid h-9 w-9 place-items-center rounded-full text-slate-500 transition hover:bg-surface hover:text-ink"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
