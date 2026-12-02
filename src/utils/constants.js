export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');
export const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || '';

export const STORAGE_KEYS = {
  token: 'token', // same key the original index.html used
  user: 'tb_user',
  cart: 'tb_cart',
  coupon: 'tb_coupon',
  orders: 'tb_orders',
};

export const DELIVERY_FEE = 40;
export const FREE_DELIVERY_ABOVE = 500;
export const MAX_QTY = 20;

export const COUPONS = {
  TASTY50: {
    code: 'TASTY50',
    percent: 50,
    maxDiscount: 150,
    firstOrderOnly: true,
    label: '50% off your first order (up to ₹150)',
  },
};
