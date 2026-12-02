import { useState } from 'react';
import { Tag, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/formatCurrency';
import { COUPONS } from '../utils/constants';

// Coupon field + price breakdown, shared by the Cart and Checkout pages.
export default function CartSummary({ children }) {
  const { subtotal, delivery, discount, total, couponCode, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState('');

  const apply = (e) => {
    e.preventDefault();
    const res = applyCoupon(code);
    if (res.ok) {
      toast.success(res.message);
      setCode('');
    } else toast.error(res.message);
  };

  return (
    <div className="summary-card">
      <h3>Order Summary</h3>

      {couponCode ? (
        <div className="coupon-applied">
          <Tag size={15} /> <strong>{couponCode}</strong>
          <span className="muted">{COUPONS[couponCode]?.label}</span>
          <button className="icon-btn" onClick={removeCoupon} aria-label="Remove coupon"><X size={15} /></button>
        </div>
      ) : (
        <form className="coupon-form" onSubmit={apply}>
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Coupon code" aria-label="Coupon code" />
          <button className="btn btn-secondary" type="submit">Apply</button>
        </form>
      )}

      <dl className="totals">
        <div><dt>Subtotal</dt><dd>{formatCurrency(subtotal)}</dd></div>
        <div><dt>Delivery</dt><dd>{delivery === 0 ? 'Free' : formatCurrency(delivery)}</dd></div>
        {discount > 0 && <div className="discount"><dt>Discount ({couponCode})</dt><dd>−{formatCurrency(discount)}</dd></div>}
        <div className="grand"><dt>Total</dt><dd>{formatCurrency(total)}</dd></div>
      </dl>
      {children}
    </div>
  );
}
