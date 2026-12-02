import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Star, Clock, ShoppingCart } from 'lucide-react';
import { toast } from 'react-toastify';
import QuantitySelector from '../components/QuantitySelector';
import FoodImage from '../components/FoodImage';
import SkeletonCard from '../components/SkeletonCard';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { useAsync } from '../hooks/useAsync';
import { useCart } from '../hooks/useCart';
import { getFood } from '../services/foodService';
import { formatCurrency } from '../utils/formatCurrency';
import { MAX_QTY } from '../utils/constants';

export default function FoodDetails() {
  const { id } = useParams();
  const { data: food, loading, error, reload } = useAsync(() => getFood(id), [id]);
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);

  if (loading) return <div className="page container"><SkeletonCard wide /></div>;
  if (error) return <div className="page container"><ErrorState message={error.message} onRetry={reload} /></div>;
  if (!food)
    return (
      <div className="page container">
        <EmptyState title="Dish not found" action={<Link className="btn btn-primary" to="/">Back to home</Link>} />
      </div>
    );

  const add = () => {
    addItem(food, qty);
    toast.success(`${qty}× ${food.name} added to cart`);
  };

  return (
    <div className="page container">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back</Link>
      <div className="food-detail">
        <FoodImage className="food-detail-img" src={food.img} alt={food.name} />
        <div className="food-detail-info">
          {food.badge && <span className="tag">{food.badge}</span>}
          <h1>{food.name}</h1>
          <p className="muted">
            <Link to={`/restaurants/${food.restaurantId}`}>{food.restaurant}</Link> · <Star size={13} className="star" fill="currentColor" /> {food.rating.toFixed(1)} · <Clock size={13} /> {food.time} min
          </p>
          <p>{food.description}</p>
          <div className="modal-row">
            <div className="modal-price">{formatCurrency(food.price * qty)}</div>
            <QuantitySelector value={qty} onChange={(n) => setQty(Math.min(MAX_QTY, Math.max(1, n)))} />
          </div>
          <button className="btn btn-primary btn-lg" onClick={add}><ShoppingCart size={17} /> Add to Cart</button>
        </div>
      </div>
    </div>
  );
}
