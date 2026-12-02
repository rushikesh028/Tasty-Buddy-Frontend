import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Star, Clock, Bike } from 'lucide-react';
import FoodCard from '../components/FoodCard';
import SkeletonCard from '../components/SkeletonCard';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import FoodImage from '../components/FoodImage';
import { useAsync } from '../hooks/useAsync';
import { getRestaurant } from '../services/restaurantService';
import { getFoods } from '../services/foodService';
import { CATEGORIES } from '../data/catalog';
import { formatCurrency } from '../utils/formatCurrency';

export default function RestaurantDetails() {
  const { id } = useParams();
  const restaurant = useAsync(() => getRestaurant(id), [id]);
  const foods = useAsync(getFoods, []);
  const [cat, setCat] = useState('all');

  const menu = useMemo(() => (foods.data ?? []).filter((f) => f.restaurantId === id), [foods.data, id]);
  const menuCats = useMemo(() => CATEGORIES.filter((c) => menu.some((f) => f.categories.includes(c.id))), [menu]);
  const shown = cat === 'all' ? menu : menu.filter((f) => f.categories.includes(cat));

  if (restaurant.loading) return <div className="page container"><SkeletonCard wide /></div>;
  if (restaurant.error) return <div className="page container"><ErrorState message={restaurant.error.message} onRetry={restaurant.reload} /></div>;
  const r = restaurant.data;
  if (!r)
    return (
      <div className="page container">
        <EmptyState title="Restaurant not found" text="It may have been removed." action={<Link className="btn btn-primary" to="/restaurants">Browse restaurants</Link>} />
      </div>
    );

  return (
    <div className="restaurant-page">
      <div className="restaurant-banner">
        <FoodImage className="restaurant-banner-img" src={r.img} alt={r.name} />
        <div className="restaurant-banner-shade" />
        <div className="container restaurant-banner-content">
          <Link to="/restaurants" className="back-link"><ArrowLeft size={16} /> All restaurants</Link>
          <h1>{r.name}</h1>
          <p>{r.about}</p>
          <div className="hero-meta">
            <span><Star size={15} className="star" fill="currentColor" /> {r.rating.toFixed(1)}</span>
            <span className="dot">•</span>
            <span><Clock size={15} /> {r.minTime}–{r.maxTime} min</span>
            <span className="dot">•</span>
            <span><Bike size={15} /> {r.deliveryFee === 0 ? 'Free delivery' : `${formatCurrency(r.deliveryFee)} delivery`}</span>
            <span className="dot">•</span>
            <span className={r.open ? 'open-tag' : 'closed-tag'}>{r.open ? 'Open now' : 'Closed'}</span>
          </div>
          <p className="muted">{r.cuisines.join(' · ')}</p>
        </div>
      </div>

      <div className="page container">
        <h2 className="section-title">Menu</h2>
        {menuCats.length > 1 && (
          <div className="chip-row">
            <button className={`pill${cat === 'all' ? ' active' : ''}`} onClick={() => setCat('all')}>All</button>
            {menuCats.map((c) => (
              <button key={c.id} className={`pill${cat === c.id ? ' active' : ''}`} onClick={() => setCat(c.id)}>{c.label}</button>
            ))}
          </div>
        )}
        {foods.loading ? (
          <div className="grid">{Array.from({ length: 3 }, (_, i) => <SkeletonCard key={i} />)}</div>
        ) : foods.error ? (
          <ErrorState message={foods.error.message} onRetry={foods.reload} />
        ) : shown.length === 0 ? (
          <EmptyState title="Menu coming soon" text="This restaurant has no dishes listed yet." />
        ) : (
          <div className="grid">{shown.map((f) => <FoodCard key={f.id} food={f} />)}</div>
        )}
      </div>
    </div>
  );
}
