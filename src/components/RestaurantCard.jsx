import { Link } from 'react-router-dom';
import { Star, Clock, Bike } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import FoodImage from './FoodImage';

export default function RestaurantCard({ restaurant: r, fluid = false }) {
  return (
    <Link to={`/restaurants/${r.id}`} className={`wide-card${fluid ? ' fluid' : ''}${r.open ? '' : ' closed'}`}>
      <FoodImage className="wide-card-img" src={r.img} alt={r.name} />
      <span className={`promo-badge${r.open ? '' : ' muted-badge'}`}>{r.open ? r.badge || 'OPEN' : 'CLOSED'}</span>
      <div className="wide-card-body">
        <h3 className="wide-card-name">{r.name}</h3>
        <p className="wide-card-cuisine">{r.cuisines.join(' · ')}</p>
        <div className="wide-card-stats">
          <span><Star size={13} className="star" fill="currentColor" /> {r.rating.toFixed(1)}</span>
          <span><Clock size={13} /> {r.minTime}–{r.maxTime} min</span>
          <span><Bike size={13} /> {r.deliveryFee === 0 ? 'Free delivery' : `${formatCurrency(r.deliveryFee)} delivery`}</span>
        </div>
      </div>
    </Link>
  );
}
