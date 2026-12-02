import { Link } from 'react-router-dom';
import { Tag, Truck, Check } from 'lucide-react';
import { toast } from 'react-toastify';
import PageHeader from '../components/PageHeader';
import { useCart } from '../hooks/useCart';
import { COUPONS, DELIVERY_FEE, FREE_DELIVERY_ABOVE } from '../utils/constants';
import { formatCurrency } from '../utils/formatCurrency';

export default function Offers() {
  const { applyCoupon, couponCode } = useCart();

  const apply = (code) => {
    const res = applyCoupon(code);
    res.ok ? toast.success(res.message) : toast.error(res.message);
  };

  return (
    <div className="page container">
      <PageHeader title="Offers" subtitle="Save more on every order" />
      <div className="offers-grid">
        {Object.values(COUPONS).map((c) => (
          <div className="offer-card" key={c.code}>
            <Tag size={26} className="offer-icon" />
            <h3>{c.code}</h3>
            <p>{c.label}</p>
            {couponCode === c.code ? (
              <span className="applied"><Check size={15} /> Applied to your cart</span>
            ) : (
              <button className="btn btn-primary" onClick={() => apply(c.code)}>Apply code</button>
            )}
          </div>
        ))}
        <div className="offer-card">
          <Truck size={26} className="offer-icon" />
          <h3>Free delivery</h3>
          <p>Orders of {formatCurrency(FREE_DELIVERY_ABOVE)} or more ship free. Otherwise a flat {formatCurrency(DELIVERY_FEE)} applies.</p>
          <Link className="btn btn-secondary" to="/restaurants">Start ordering</Link>
        </div>
      </div>
    </div>
  );
}
