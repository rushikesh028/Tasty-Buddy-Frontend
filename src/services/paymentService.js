import { request } from './api';
import { RAZORPAY_KEY_ID } from '../utils/constants';

/*
 * Observed contract (original index.html):
 *   POST /api/payment/create?amount=<rupees>  ->  { id: <razorpay order id>, amount: <paise> }
 *   POST /api/payment/verify  (form-urlencoded)
 *        razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId
 *
 * Note: the amount is supplied by the client in the existing API. A production
 * backend should recompute the amount from the order server-side.
 */
export function createPayment(amountInRupees) {
  return request('/api/payment/create', { method: 'POST', query: { amount: String(amountInRupees) } });
}

export function verifyPayment({ razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId }) {
  return request('/api/payment/verify', {
    method: 'POST',
    form: { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId: String(orderId) },
  });
}

let scriptPromise;
export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.async = true;
      s.onload = () => resolve(window.Razorpay);
      s.onerror = () => {
        scriptPromise = null;
        reject(new Error('Could not load Razorpay Checkout. Check your connection.'));
      };
      document.body.appendChild(s);
    });
  }
  return scriptPromise;
}

/**
 * Opens Razorpay Checkout. Resolves with the Razorpay response on success,
 * rejects with { cancelled: true } if dismissed, or an Error on failure.
 */
export async function openCheckout({ razorpayOrder, user, contact }) {
  if (!RAZORPAY_KEY_ID) throw new Error('Razorpay key is not configured (VITE_RAZORPAY_KEY_ID).');
  const Razorpay = await loadRazorpay();
  return new Promise((resolve, reject) => {
    const rzp = new Razorpay({
      key: RAZORPAY_KEY_ID,
      amount: razorpayOrder.amount,
      currency: 'INR',
      name: 'TastyBuddy',
      description: 'Food Order Payment',
      order_id: razorpayOrder.id,
      prefill: { name: contact?.name || user?.name || '', email: user?.email || '', contact: contact?.phone || '' },
      theme: { color: '#E50914' },
      handler: (response) => resolve(response),
      modal: { ondismiss: () => reject({ cancelled: true }) },
    });
    rzp.on('payment.failed', (r) => reject(new Error(r?.error?.description || 'Payment failed.')));
    rzp.open();
  });
}
