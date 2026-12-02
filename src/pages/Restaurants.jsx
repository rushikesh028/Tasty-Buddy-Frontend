import { useMemo, useState } from 'react';
import { Search, Store } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import RestaurantCard from '../components/RestaurantCard';
import SkeletonCard from '../components/SkeletonCard';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { useAsync } from '../hooks/useAsync';
import { getRestaurants, searchRestaurants } from '../services/restaurantService';

const SORTS = {
  rating: { label: 'Rating', fn: (a, b) => b.rating - a.rating },
  time: { label: 'Delivery time', fn: (a, b) => a.minTime - b.minTime },
  fee: { label: 'Delivery fee', fn: (a, b) => a.deliveryFee - b.deliveryFee },
  name: { label: 'Name', fn: (a, b) => a.name.localeCompare(b.name) },
};

export default function Restaurants() {
  const { data, loading, error, reload } = useAsync(getRestaurants, []);
  const [query, setQuery] = useState('');
  const [cuisine, setCuisine] = useState('All');
  const [sort, setSort] = useState('rating');

  const cuisines = useMemo(() => ['All', ...new Set((data ?? []).flatMap((r) => r.cuisines))], [data]);

  const list = useMemo(() => {
    let out = searchRestaurants(data ?? [], query);
    if (cuisine !== 'All') out = out.filter((r) => r.cuisines.includes(cuisine));
    return [...out].sort(SORTS[sort].fn);
  }, [data, query, cuisine, sort]);

  return (
    <div className="page container">
      <PageHeader title="Restaurants" subtitle="Order from the best kitchens near you" />

      <div className="toolbar">
        <div className="field-inline">
          <Search size={16} aria-hidden="true" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search restaurants or cuisines" aria-label="Search restaurants" />
        </div>
        <label className="select-wrap">
          <span className="muted">Sort by</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </label>
      </div>

      <div className="chip-row" role="group" aria-label="Cuisine filter">
        {cuisines.map((c) => (
          <button key={c} className={`pill${cuisine === c ? ' active' : ''}`} onClick={() => setCuisine(c)}>{c}</button>
        ))}
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : loading ? (
        <div className="grid grid-wide">{Array.from({ length: 6 }, (_, i) => <SkeletonCard wide key={i} />)}</div>
      ) : list.length === 0 ? (
        <EmptyState icon={Store} title="No restaurants found" text="Try a different search or cuisine." action={<button className="btn btn-secondary" onClick={() => { setQuery(''); setCuisine('All'); }}>Clear filters</button>} />
      ) : (
        <div className="grid grid-wide">{list.map((r) => <RestaurantCard key={r.id} restaurant={r} fluid />)}</div>
      )}
    </div>
  );
}
