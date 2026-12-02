import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Trophy, RotateCcw, ChevronRight } from 'lucide-react';
import HeroSection from '../components/HeroSection';
import CategorySlider from '../components/CategorySlider';
import FoodSection from '../components/FoodSection';
import PromoBanner from '../components/PromoBanner';
import RestaurantCard from '../components/RestaurantCard';
import SkeletonCard from '../components/SkeletonCard';
import ErrorState from '../components/ErrorState';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../hooks/useAuth';
import { getFoods, getCategories, getHeroFood, getPopularFoods } from '../services/foodService';
import { getRestaurants } from '../services/restaurantService';
import { getLocalOrders } from '../services/orderService';

export default function Home() {
  const [category, setCategory] = useState(null);
  const { isAuthenticated } = useAuth();
  const categories = getCategories();

  const foods = useAsync(getFoods, []);
  const restaurants = useAsync(getRestaurants, []);

  const filtered = useMemo(() => {
    const list = foods.data ?? [];
    return category ? list.filter((f) => f.categories.includes(category)) : list;
  }, [foods.data, category]);

  // "Order again": previously ordered items (from orders placed in this browser), else popular picks.
  const { orderAgain, hasHistory } = useMemo(() => {
    if (isAuthenticated && foods.data) {
      const seen = new Set();
      const prior = [];
      getLocalOrders().forEach((o) =>
        o.items.forEach((i) => {
          const f = foods.data.find((x) => x.id === i.id);
          if (f && !seen.has(f.id)) {
            seen.add(f.id);
            prior.push(f);
          }
        })
      );
      if (prior.length) return { orderAgain: prior.slice(0, 10), hasHistory: true };
    }
    return { orderAgain: getPopularFoods(), hasHistory: false };
  }, [isAuthenticated, foods.data]);

  const activeLabel = categories.find((c) => c.id === category)?.label;

  return (
    <>
      <HeroSection food={getHeroFood()} />
      <CategorySlider categories={categories} active={category} onSelect={setCategory} />

      {foods.error ? (
        <ErrorState message={foods.error.message} onRetry={foods.reload} />
      ) : (
        <FoodSection
          title={activeLabel ? `${activeLabel} Picks` : 'Trending Now'}
          icon={Flame}
          foods={filtered}
          loading={foods.loading}
          seeAllTo={activeLabel ? `/search?q=${encodeURIComponent(activeLabel)}` : '/search?q=a'}
          emptyText="No dishes in this category yet."
        />
      )}

      <PromoBanner />

      <section className="section">
        <div className="section-header">
          <h2 className="section-title"><Trophy size={22} aria-hidden="true" /> Top Restaurants Near You</h2>
          <Link className="section-link" to="/restaurants">See All <ChevronRight size={14} /></Link>
        </div>
        <div className="row-scroll">
          {restaurants.loading
            ? Array.from({ length: 4 }, (_, i) => <SkeletonCard wide key={i} />)
            : (restaurants.data ?? []).slice(0, 6).map((r) => <RestaurantCard key={r.id} restaurant={r} />)}
        </div>
      </section>

      <FoodSection
        title={hasHistory ? 'Order Again' : 'Popular Right Now'}
        icon={RotateCcw}
        foods={orderAgain}
        loading={foods.loading}
      />
    </>
  );
}
