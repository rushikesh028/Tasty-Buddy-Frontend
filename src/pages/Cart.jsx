import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import QuantitySelector from '../components/QuantitySelector';
import CartSummary from '../components/CartSummary';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import FoodImage from '../components/FoodImage';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/formatCurrency';

export default function Cart() {
  const { items, setQty, removeItem, clearCart, itemCount } = useCart();
  const navigate = useNavigate();
  const [confirmClear, setConfirmClear] = useState(false);

  if (items.length === 0)
    return (
      <div className="page container">
        <EmptyState icon={ShoppingBag} title="Your cart is empty" text="Looks like you haven't added anything yet." action={<Link className="btn btn-primary" to="/restaurants">Browse restaurants</Link>} />
      </div>
    );

  return (
    <div className="page container">
      <PageHeader title="Your Cart" subtitle={`${itemCount} item${itemCount === 1 ? '' : 's'}`}>
        <button className="btn btn-ghost" onClick={() => setConfirmClear(true)}><Trash2 size={16} /> Clear cart</button>
      </PageHeader>

      <div className="two-col">
        <ul className="cart-list">
          {items.map((i) => (
            <li key={i.id} className="cart-line big">
              <FoodImage className="cart-line-img" src={i.img} alt={i.name} />
              <div className="cart-line-info">
                <strong>{i.name}</strong>
                <span className="muted">{i.restaurant}</span>
                <span className="muted">{formatCurrency(i.price)} each</span>
              </div>
              <QuantitySelector value={i.qty} onChange={(q) => setQty(i.id, q)} />
              <span className="cart-line-price">{formatCurrency(i.price * i.qty)}</span>
              <button className="icon-btn danger" onClick={() => removeItem(i.id)} aria-label={`Remove ${i.name}`}><Trash2 size={17} /></button>
            </li>
          ))}
        </ul>
        <CartSummary>
          <button className="btn btn-primary btn-block btn-lg" onClick={() => navigate('/checkout')}>Proceed to Checkout</button>
        </CartSummary>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear your cart?"
        message="All items will be removed."
        confirmLabel="Clear cart"
        onConfirm={() => { clearCart(); setConfirmClear(false); }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
