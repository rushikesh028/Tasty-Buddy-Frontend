import { useEffect, useState } from 'react';
import { X, Star, Clock, ShoppingCart } from 'lucide-react';
import { toast } from 'react-toastify';
import { useCart } from '../hooks/useCart';
import { useUI } from '../hooks/useUI';
import { formatCurrency } from '../utils/formatCurrency';
import { MAX_QTY } from '../utils/constants';
import QuantitySelector from './QuantitySelector';
import FoodImage from './FoodImage';

export default function FoodDetailsModal() {
  const { selectedFood: food, closeFood } = useUI();
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);

  useEffect(() => setQty(1), [food?.id]);

  useEffect(() => {
    if (!food) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeFood();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [food, closeFood]);

  if (!food) return null;

  const safeQty = (n) => setQty(Math.min(MAX_QTY, Math.max(1, n)));
  const add = () => {
    addItem(food, qty);
    toast.success(`${qty}× ${food.name} added to cart`);
    closeFood();
  };

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && closeFood()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="food-modal-title">
        <button className="modal-close" onClick={closeFood} aria-label="Close">
          <X size={18} />
        </button>
        <FoodImage className="modal-img" src={food.img} alt={food.name} />
        <div className="modal-body">
          <h2 className="modal-title" id="food-modal-title">{food.name}</h2>
          <p className="modal-rest">
            {food.restaurant} · <Star size={13} className="star" fill="currentColor" /> {food.rating.toFixed(1)} · <Clock size={13} /> {food.time} min
          </p>
          <p className="modal-desc">{food.description}</p>
          <div className="modal-row">
            <div className="modal-price">{formatCurrency(food.price * qty)}</div>
            <QuantitySelector value={qty} onChange={safeQty} />
          </div>
          <button className="btn btn-primary btn-block" onClick={add}>
            <ShoppingCart size={17} /> Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
