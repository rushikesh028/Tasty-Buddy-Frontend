import { createContext, useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { COUPONS, DELIVERY_FEE, FREE_DELIVERY_ABOVE, MAX_QTY, STORAGE_KEYS } from '../utils/constants';
import { getLocalOrders } from '../services/orderService';

export const CartContext = createContext(null);

const clampQty = (n) => Math.min(MAX_QTY, Math.max(1, Math.floor(Number(n) || 1)));

function load(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function sanitize(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter((i) => i && i.id && Number.isFinite(i.price) && i.price >= 0)
    .map((i) => ({ ...i, qty: clampQty(i.qty) }));
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const { item, qty } = action;
      const existing = state.find((i) => i.id === item.id);
      if (existing) return state.map((i) => (i.id === item.id ? { ...i, qty: clampQty(i.qty + qty) } : i));
      return [...state, { id: item.id, name: item.name, price: item.price, img: item.img, restaurant: item.restaurant, qty: clampQty(qty) }];
    }
    case 'SET_QTY':
      return action.qty < 1
        ? state.filter((i) => i.id !== action.id)
        : state.map((i) => (i.id === action.id ? { ...i, qty: clampQty(action.qty) } : i));
    case 'REMOVE':
      return state.filter((i) => i.id !== action.id);
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, null, () => sanitize(load(STORAGE_KEYS.cart, [])));
  const [couponCode, setCouponCode] = useState(() => load(STORAGE_KEYS.coupon, null));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (couponCode) localStorage.setItem(STORAGE_KEYS.coupon, JSON.stringify(couponCode));
    else localStorage.removeItem(STORAGE_KEYS.coupon);
  }, [couponCode]);

  const addItem = useCallback((item, qty = 1) => dispatch({ type: 'ADD', item, qty }), []);
  const setQty = useCallback((id, qty) => dispatch({ type: 'SET_QTY', id, qty }), []);
  const removeItem = useCallback((id) => dispatch({ type: 'REMOVE', id }), []);
  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR' });
    setCouponCode(null);
  }, []);

  /** Returns { ok, message } so the UI can toast the outcome. */
  const applyCoupon = useCallback((raw) => {
    const code = String(raw || '').trim().toUpperCase();
    const coupon = COUPONS[code];
    if (!code) return { ok: false, message: 'Enter a coupon code.' };
    if (!coupon) return { ok: false, message: 'Invalid coupon code.' };
    if (coupon.firstOrderOnly && getLocalOrders().length > 0)
      return { ok: false, message: `${code} is valid on your first order only.` };
    setCouponCode(code);
    return { ok: true, message: `${code} applied!` };
  }, []);
  const removeCoupon = useCallback(() => setCouponCode(null), []);

  const totals = useMemo(() => {
    const itemCount = items.reduce((s, i) => s + i.qty, 0);
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const delivery = items.length === 0 ? 0 : subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
    const coupon = couponCode ? COUPONS[couponCode] : null;
    const discount = coupon ? Math.min(Math.round((subtotal * coupon.percent) / 100), coupon.maxDiscount) : 0;
    const total = Math.max(0, subtotal + delivery - discount);
    return { itemCount, subtotal, delivery, discount, total };
  }, [items, couponCode]);

  const value = useMemo(
    () => ({ items, ...totals, couponCode, addItem, setQty, removeItem, clearCart, applyCoupon, removeCoupon }),
    [items, totals, couponCode, addItem, setQty, removeItem, clearCart, applyCoupon, removeCoupon]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
