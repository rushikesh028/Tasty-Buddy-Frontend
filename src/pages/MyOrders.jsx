import { Link } from 'react-router-dom';
import { Package, Info } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import { getLocalOrders } from '../services/orderService';
import { formatCurrency } from '../utils/formatCurrency';

export const formatDate = (iso) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function MyOrders() {
  const orders = getLocalOrders();

  return (
    <div className="page container">
      <PageHeader title="My Orders" subtitle="Orders paid from this device" />
      <p className="note"><Info size={14} /> The backend has no order-history endpoint yet, so this list shows orders placed in this browser. Connect a GET orders endpoint in services/orderService.js to show all devices.</p>

      {orders.length === 0 ? (
        <EmptyState icon={Package} title="No orders yet" text="Your confirmed orders will appear here." action={<Link className="btn btn-primary" to="/restaurants">Order something</Link>} />
      ) : (
        <ul className="order-list">
          {orders.map((o) => (
            <li key={o.id} className="order-card">
              <div>
                <strong>Order #{o.id}</strong>
                <span className="muted">{formatDate(o.createdAt)}</span>
                <span className="muted">{o.items.reduce((s, i) => s + i.qty, 0)} items · {o.items.map((i) => i.name).slice(0, 2).join(', ')}{o.items.length > 2 ? '…' : ''}</span>
              </div>
              <div className="order-right">
                <span className="status-chip">{o.status}</span>
                <strong>{formatCurrency(o.totals.total)}</strong>
                <Link className="btn btn-secondary btn-sm" to={`/orders/${o.id}`}>View details</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
