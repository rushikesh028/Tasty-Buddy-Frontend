import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SearchBar from '../components/SearchBar';
import FoodCard from '../components/FoodCard';
import RestaurantCard from '../components/RestaurantCard';
import CategorySlider from '../components/CategorySlider';
import SkeletonCard from '../components/SkeletonCard';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { useAsync } from '../hooks/useAsync';
import { getFoods, getCategories, searchFoods } from '../services/foodService';
import { getRestaurants, searchRestaurants } from '../services/restaurantService';

export default function Search() {
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';
  const [category, setCategory] = useState(null);
  const [sort, setSort] = useState('relevance');
  const foods = useAsync(getFoods, []);
  const restaurants = useAsync(getRestaurants, []);

  const foodResults = useMemo(() => {
    // "a" is the See-All shortcut from Home, meaning "show everything".
    let list = q === 'a' ? foods.data ?? [] : searchFoods(foods.data ?? [], q);
    if (category) list = list.filter((f) => f.categories.includes(category));
    if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [foods.data, q, category, sort]);

  const restaurantResults = useMemo(
    () => (category ? [] : q === 'a' ? [] : searchRestaurants(restaurants.data ?? [], q)),
    [restaurants.data, q, category]
  );

  const loading = foods.loading || restaurants.loading;
  const error = foods.error || restaurants.error;
  const none = !loading && foodResults.length === 0 && restaurantResults.length === 0;

  return (
    <div className="page container">
      <PageHeader title={q && q !== 'a' ? `Results for “${q}”` : 'All dishes'} />
      <div className="search-page-bar"><SearchBar key={q} initial={q === 'a' ? '' : q} /></div>

      <CategorySlider categories={getCategories()} active={category} onSelect={setCategory} />
      <div className="toolbar">
        <span className="muted">{loading ? 'Searching…' : `${foodResults.length} dishes · ${restaurantResults.length} restaurants`}</span>
        <label className="select-wrap">
          <span className="muted">Sort by</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="relevance">Relevance</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating">Rating</option>
          </select>
        </label>
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={() => { foods.reload(); restaurants.reload(); }} />
      ) : loading ? (
        <div className="grid">{Array.from({ length: 6 }, (_, i) => <SkeletonCard key={i} />)}</div>
      ) : none ? (
        <EmptyState icon={SearchX} title="No results found" text="Check the spelling or try a broader term like “pizza” or “indian”." />
      ) : (
        <>
          {restaurantResults.length > 0 && (
            <>
              <h2 className="section-title sub">Restaurants</h2>
              <div className="grid grid-wide">{restaurantResults.map((r) => <RestaurantCard key={r.id} restaurant={r} fluid />)}</div>
            </>
          )}
          {foodResults.length > 0 && (
            <>
              <h2 className="section-title sub">Dishes</h2>
              <div className="grid">{foodResults.map((f) => <FoodCard key={f.id} food={f} />)}</div>
            </>
          )}
        </>
      )}
    </div>
  );
}
