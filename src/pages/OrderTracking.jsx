import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Circle, ChefHat, Bike, PackageCheck, ArrowLeft, Info } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { getLocalOrder } from '../services/orderService';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from './MyOrders';

// Only the first step is real: it is reached after server-side payment verification.
// The backend exposes no status endpoint, so later stages are shown as not yet reported
// rather than being faked.
const STEPS = [
  { key: 'CONFIRMED', label: 'Order confirmed', icon: CheckCircle2 },
  { key: 'PREPARING', label: 'Preparing', icon: ChefHat },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for delivery', icon: Bike },
  { key: 'DELIVERED', label: 'Delivered', icon: PackageCheck },
];

export default function OrderTracking() {
  const { id } = useParams();
  const order = getLocalOrder(id);

  if (!order)
    return (
      <div className="page container">
        <EmptyState title="Order not found" text="We can only show orders placed from this device." action={<Link className="btn btn-primary" to="/orders">My orders</Link>} />
      </div>
    );

  const reached = Math.max(0, STEPS.findIndex((s) => s.key === order.status));

  return (
    <div className="page container narrow">
      <Link to="/orders" className="back-link"><ArrowLeft size={16} /> My orders</Link>
      <div className="confirm-banner">
        <CheckCircle2 size={36} />
        <div>
          <h1>Order #{order.id}</h1>
          <p className="muted">Placed {formatDate(order.createdAt)}</p>
        </div>
      </div>

      <ol className="tracker">
        {STEPS.map((s, i) => {
          const done = i <= reached;
          const Icon = done ? s.icon : Circle;
          return (
            <li key={s.key} className={done ? 'done' : ''}>
              <span className="tracker-dot"><Icon size={18} /></span>
              <span>{s.label}</span>
              {!done && <small className="muted">Not reported yet</small>}
            </li>
          );
        })}
      </ol>
      <p className="note"><Info size={14} /> Live delivery status will appear here once the backend exposes an order-status endpoint.</p>

      <section className="panel">
        <h3>Items</h3>
        <ul className="mini-items">
          {order.items.map((i) => (
            <li key={i.id}><span>{i.qty} × {i.name}</span><strong>{formatCurrency(i.price * i.qty)}</strong></li>
          ))}
        </ul>
        <dl className="totals">
          <div><dt>Subtotal</dt><dd>{formatCurrency(order.totals.subtotal)}</dd></div>
          <div><dt>Delivery</dt><dd>{order.totals.delivery === 0 ? 'Free' : formatCurrency(order.totals.delivery)}</dd></div>
          {order.totals.discount > 0 && <div className="discount"><dt>Discount</dt><dd>−{formatCurrency(order.totals.discount)}</dd></div>}
          <div className="grand"><dt>Paid</dt><dd>{formatCurrency(order.totals.total)}</dd></div>
        </dl>
      </section>

      <section className="panel">
        <h3>Delivering to</h3>
        <p>{order.contact.name} · {order.contact.phone}</p>
        <p className="muted">{order.address.line}, {order.address.city} {order.address.pincode}</p>
      </section>
    </div>
  );
}
