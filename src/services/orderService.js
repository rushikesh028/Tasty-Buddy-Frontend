import { request } from './api';
import { STORAGE_KEYS } from '../utils/constants';

/*
 * Observed contract (original index.html):
 *   POST /api/orders/place   Authorization: Bearer <token>   (NO request body)  ->  { id, ... }
 *
 * The original never sent cart items, so the backend either builds the order from
 * a server-side cart or ignores the body. If your PlaceOrderRequest DTO expects
 * items/address, return it from buildOrderPayload() below - that is the only
 * place that needs to change.
 */
export function buildOrderPayload(/* { items, address, contact, totals } */) {
  return undefined; // undefined => no body, matching the original request
}

export function placeOrder(details) {
  const payload = buildOrderPayload(details);
  return request('/api/orders/place', { method: 'POST', json: payload });
}

/*
 * No "list orders" or "order status" endpoint exists in the known contract.
 * Order history therefore comes from orders placed in THIS browser and is stored
 * locally after a payment has been verified server-side. It is not live data.
 */
export function getLocalOrders() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.orders)) || [];
  } catch {
    return [];
  }
}

export function saveLocalOrder(order) {
  const orders = [order, ...getLocalOrders().filter((o) => o.id !== order.id)];
  localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  return orders;
}

export const getLocalOrder = (id) => getLocalOrders().find((o) => String(o.id) === String(id)) ?? null;
