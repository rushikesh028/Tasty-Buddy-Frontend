import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, ShoppingBag, Info, Lock } from 'lucide-react';
import { toast } from 'react-toastify';
import PageHeader from '../components/PageHeader';
import Field from '../components/Field';
import CartSummary from '../components/CartSummary';
import EmptyState from '../components/EmptyState';
import FoodImage from '../components/FoodImage';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { placeOrder, saveLocalOrder } from '../services/orderService';
import { createPayment, openCheckout, verifyPayment } from '../services/paymentService';
import { formatCurrency } from '../utils/formatCurrency';
import { isPhone, isPincode } from '../utils/validators';

export default function Checkout() {
  const { user } = useAuth();
  const cart = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user?.name || '', phone: '', address: '', city: '', pincode: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState('');
  const busyRef = useRef(false); // synchronous guard against double clicks
  const pendingOrder = useRef(null); // reuse the created order if the user retries payment

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  if (cart.items.length === 0)
    return (
      <div className="page container">
        <EmptyState icon={ShoppingBag} title="Nothing to check out" text="Add some dishes to your cart first." action={<Link className="btn btn-primary" to="/restaurants">Browse restaurants</Link>} />
      </div>
    );

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter the recipient name.';
    if (!isPhone(form.phone)) e.phone = 'Enter a valid 10-digit mobile number.';
    if (form.address.trim().length < 6) e.address = 'Enter your full delivery address.';
    if (form.city.trim().length < 2) e.city = 'Enter your city.';
    if (!isPincode(form.pincode)) e.pincode = 'Enter a 6-digit pincode.';
    return e;
  };

  const pay = async () => {
    if (busyRef.current) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    busyRef.current = true;
    setBusy(true);
    const snapshot = { items: cart.items, totals: { subtotal: cart.subtotal, delivery: cart.delivery, discount: cart.discount, total: cart.total, coupon: cart.couponCode } };
    const details = { ...snapshot, address: { line: form.address.trim(), city: form.city.trim(), pincode: form.pincode.trim() }, contact: { name: form.name.trim(), phone: form.phone.replace(/\D/g, '') } };

    try {
      // 1. Place the order (reuse it if a previous payment attempt was cancelled).
      let orderId;
      if (pendingOrder.current && pendingOrder.current.total === cart.total) {
        orderId = pendingOrder.current.orderId;
      } else {
        setStage('Placing your order…');
        const order = await placeOrder(details);
        orderId = order?.id;
        if (orderId === undefined || orderId === null) throw new Error('The server did not return an order id.');
        pendingOrder.current = { orderId, total: cart.total };
      }

      // 2. Create the Razorpay order via the backend.
      setStage('Preparing secure payment…');
      const razorpayOrder = await createPayment(cart.total);
      if (!razorpayOrder?.id || !razorpayOrder?.amount) throw new Error('The server returned an invalid payment order.');

      // 3. Razorpay Checkout.
      setStage('Waiting for payment…');
      const response = await openCheckout({ razorpayOrder, user, contact: details.contact });

      // 4. Server-side verification. The order is only marked paid after this succeeds.
      setStage('Verifying payment…');
      await verifyPayment({
        razorpayOrderId: response.razorpay_order_id,
        razorpayPaymentId: response.razorpay_payment_id,
        razorpaySignature: response.razorpay_signature,
        orderId,
      });

      saveLocalOrder({
        id: orderId,
        createdAt: new Date().toISOString(),
        status: 'CONFIRMED',
        paymentId: response.razorpay_payment_id,
        ...details,
      });
      pendingOrder.current = null;
      toast.success('Payment successful! Your order is confirmed.');
      navigate(`/orders/${orderId}`, { replace: true });
      cart.clearCart(); // cleared only after verified payment
    } catch (err) {
      if (err?.cancelled) toast.info('Payment cancelled. Your cart is safe, try again whenever you are ready.');
      else toast.error(err?.message || 'Payment failed. You have not been charged.');
    } finally {
      busyRef.current = false;
      setBusy(false);
      setStage('');
    }
  };

  return (
    <div className="page container">
      <PageHeader title="Checkout" />
      <div className="two-col">
        <div className="stack">
          <section className="panel">
            <h3>Delivery details</h3>
            <div className="form-grid">
              <Field label="Full name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
              <Field label="Mobile number" type="tel" inputMode="numeric" value={form.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" />
              <div className="span-2"><Field label="Address" value={form.address} onChange={set('address')} error={errors.address} autoComplete="street-address" /></div>
              <Field label="City" value={form.city} onChange={set('city')} error={errors.city} autoComplete="address-level2" />
              <Field label="Pincode" inputMode="numeric" maxLength={6} value={form.pincode} onChange={set('pincode')} error={errors.pincode} autoComplete="postal-code" />
            </div>
            <p className="note"><Info size={14} /> The backend currently has no address endpoint, so these details are validated here and kept with your order on this device only.</p>
          </section>

          <section className="panel">
            <h3>Payment method</h3>
            <label className="radio-card selected">
              <input type="radio" checked readOnly />
              <CreditCard size={20} />
              <span><strong>Razorpay</strong><br /><small className="muted">UPI, cards, netbanking and wallets (test mode)</small></span>
            </label>
          </section>

          <section className="panel">
            <h3>Your items</h3>
            <ul className="mini-items">
              {cart.items.map((i) => (
                <li key={i.id}>
                  <FoodImage className="mini-img" src={i.img} alt={i.name} />
                  <span>{i.qty} × {i.name}</span>
                  <strong>{formatCurrency(i.price * i.qty)}</strong>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <CartSummary>
          <button className="btn btn-primary btn-block btn-lg" onClick={pay} disabled={busy}>
            <Lock size={16} /> {busy ? stage || 'Processing…' : `Pay ${formatCurrency(cart.total)}`}
          </button>
          <p className="note center">Payments are processed securely by Razorpay.</p>
        </CartSummary>
      </div>
    </div>
  );
}
