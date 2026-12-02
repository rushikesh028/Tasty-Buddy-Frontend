import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { X, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useUI } from '../hooks/useUI';
import { formatCurrency } from '../utils/formatCurrency';
import QuantitySelector from './QuantitySelector';
import EmptyState from './EmptyState';
import FoodImage from './FoodImage';

export default function CartDrawer() {
  const { cartOpen, closeCart } = useUI();
  const { items, subtotal, delivery, discount, total, setQty, removeItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!cartOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeCart();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [cartOpen, closeCart]);

  if (!cartOpen) return null;

  const go = (to) => {
    closeCart();
    navigate(to);
  };

  return (
    <div className="overlay drawer-overlay" onMouseDown={(e) => e.target === e.currentTarget && closeCart()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Shopping cart">
        <header className="drawer-head">
          <h2>Your Cart</h2>
          <button className="icon-btn" onClick={closeCart} aria-label="Close cart">
            <X size={20} />
          </button>
        </header>

        {items.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            text="Add something delicious to get started."
            action={<button className="btn btn-primary" onClick={() => go('/restaurants')}>Browse restaurants</button>}
          />
        ) : (
          <>
            <ul className="drawer-items">
              {items.map((i) => (
                <li key={i.id} className="cart-line">
                  <FoodImage className="cart-line-img" src={i.img} alt={i.name} />
                  <div className="cart-line-info">
                    <strong>{i.name}</strong>
                    <span className="muted">{i.restaurant}</span>
                    <span className="cart-line-price">{formatCurrency(i.price * i.qty)}</span>
                  </div>
                  <div className="cart-line-actions">
                    <QuantitySelector size="sm" value={i.qty} onChange={(q) => setQty(i.id, q)} />
                    <button className="icon-btn danger" onClick={() => removeItem(i.id)} aria-label={`Remove ${i.name}`}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="drawer-foot">
              <dl className="totals compact">
                <div><dt>Subtotal</dt><dd>{formatCurrency(subtotal)}</dd></div>
                <div><dt>Delivery</dt><dd>{delivery === 0 ? 'Free' : formatCurrency(delivery)}</dd></div>
                {discount > 0 && <div className="discount"><dt>Discount</dt><dd>−{formatCurrency(discount)}</dd></div>}
                <div className="grand"><dt>Total</dt><dd>{formatCurrency(total)}</dd></div>
              </dl>
              <button className="btn btn-primary btn-block" onClick={() => go('/checkout')}>Checkout</button>
              <Link to="/cart" className="btn btn-ghost btn-block" onClick={closeCart}>View full cart</Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
