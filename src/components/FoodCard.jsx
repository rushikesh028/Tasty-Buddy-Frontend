import { Plus, Star, Clock } from 'lucide-react';
import { toast } from 'react-toastify';
import { useCart } from '../hooks/useCart';
import { useUI } from '../hooks/useUI';
import { formatCurrency } from '../utils/formatCurrency';
import FoodImage from './FoodImage';

export default function FoodCard({ food }) {
  const { addItem } = useCart();
  const { openFood } = useUI();

  const handleAdd = (e) => {
    e.stopPropagation();
    addItem(food, 1);
    toast.success(`${food.name} added to cart`);
  };

  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openFood(food);
    }
  };

  return (
    <article className="food-card" role="button" tabIndex={0} onClick={() => openFood(food)} onKeyDown={onKey} aria-label={`${food.name}, ${formatCurrency(food.price)}`}>
      <FoodImage className="food-card-img" src={food.img} alt={food.name} />
      {food.badge && <span className="promo-badge">{food.badge}</span>}
      <div className="food-card-body">
        <div className="food-card-top">
          <h3 className="food-card-name">{food.name}</h3>
          <span className="food-card-price">{formatCurrency(food.price)}</span>
        </div>
        <p className="food-card-rest">{food.restaurant}</p>
        <div className="food-card-footer">
          <div className="food-card-rating">
            <Star size={12} className="star" fill="currentColor" /> {food.rating.toFixed(1)}
            <span className="sep">·</span>
            <Clock size={12} /> {food.time} min
          </div>
          <button className="add-btn" onClick={handleAdd} aria-label={`Add ${food.name} to cart`}>
            <Plus size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
