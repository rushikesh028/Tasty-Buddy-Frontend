import { Pizza, Sandwich, Soup, Fish, Utensils, Drumstick, Salad, CakeSlice, CupSoda, CookingPot, Flame } from 'lucide-react';

const MAP = { Pizza, Sandwich, Soup, Fish, Utensils, Drumstick, Salad, CakeSlice, CupSoda, CookingPot, Flame };

export default function CategoryIcon({ name, size = 16 }) {
  const Icon = MAP[name] || Utensils;
  return <Icon size={size} aria-hidden="true" />;
}
