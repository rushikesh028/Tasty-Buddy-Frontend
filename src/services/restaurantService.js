import { RESTAURANTS } from '../data/catalog';

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

export async function getRestaurants() {
  await delay();
  return RESTAURANTS;
}

export async function getRestaurant(id) {
  await delay(150);
  return RESTAURANTS.find((r) => r.id === id) ?? null;
}

export function searchRestaurants(list, query) {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter((r) => r.name.toLowerCase().includes(q) || r.cuisines.some((c) => c.toLowerCase().includes(q)));
}
