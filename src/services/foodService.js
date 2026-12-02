import { FOODS, CATEGORIES, HERO_FOOD_ID, ORDER_AGAIN_IDS } from '../data/catalog';
import { RESTAURANTS } from '../data/catalog';

// No food endpoints exist on the backend contract, so this reads the local catalog.
// Functions are async-shaped so components can show loading states and a future
// backend swap does not change call sites.
const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const restaurantById = Object.fromEntries(RESTAURANTS.map((r) => [r.id, r]));

const withRestaurant = (f) => ({ ...f, restaurant: restaurantById[f.restaurantId]?.name ?? '' });

export async function getFoods() {
  await delay();
  return FOODS.map(withRestaurant);
}

export async function getFood(id) {
  await delay(150);
  const f = FOODS.find((x) => x.id === id);
  return f ? withRestaurant(f) : null;
}

export const getCategories = () => CATEGORIES;
export const getHeroFood = () => withRestaurant(FOODS.find((f) => f.id === HERO_FOOD_ID));
export const getPopularFoods = () =>
  ORDER_AGAIN_IDS.map((id) => FOODS.find((f) => f.id === id)).filter(Boolean).map(withRestaurant);

export function searchFoods(foods, query) {
  const q = query.trim().toLowerCase();
  if (!q) return foods;
  return foods.filter(
    (f) =>
      f.name.toLowerCase().includes(q) ||
      f.restaurant.toLowerCase().includes(q) ||
      f.description.toLowerCase().includes(q) ||
      f.categories.some((c) => c.includes(q))
  );
}
