import { Flame, Star, Clock, Play, Info } from 'lucide-react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useUI } from '../hooks/useUI';

export default function HeroSection({ food }) {
  const { addItem } = useCart();
  const { openFood } = useUI();
  const navigate = useNavigate();
  if (!food) return <div className="hero hero-loading" aria-hidden="true" />;

  const orderNow = () => {
    addItem(food, 1);
    toast.success(`${food.name} added to cart`);
    navigate('/checkout');
  };

  return (
    <section className="hero">
      <div className="hero-bg" style={{ '--hero-img': `url(${food.img.replace('w=600', 'w=1600')})` }} />
      <div className="hero-content">
        <span className="hero-badge">
          <Flame size={14} aria-hidden="true" /> Featured Today
        </span>
        <h1 className="hero-title">
          WOOD-FIRED
          <br />
          <span className="highlight">MARGHERITA</span>
          <br />
          PIZZA
        </h1>
        <p className="hero-desc">{food.description}</p>
        <div className="hero-meta">
          <span>
            <Star size={15} className="star" fill="currentColor" /> {food.rating.toFixed(1)}
          </span>
          <span className="dot">•</span>
          <span>
            <Clock size={15} /> {food.time} min
          </span>
          <span className="dot">•</span>
          <span>{food.restaurant}</span>
        </div>
        <div className="hero-actions">
          <button className="btn btn-primary btn-lg" onClick={orderNow}>
            <Play size={16} fill="currentColor" /> Order Now
          </button>
          <button className="btn btn-glass btn-lg" onClick={() => openFood(food)}>
            <Info size={16} /> More Info
          </button>
        </div>
      </div>
    </section>
  );
}
