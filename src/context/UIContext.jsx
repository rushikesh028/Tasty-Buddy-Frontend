import { createContext, useCallback, useMemo, useState } from 'react';

export const UIContext = createContext(null);

// Global UI state: cart drawer + the food details modal (shared by every page).
export function UIProvider({ children }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedFood, setSelectedFood] = useState(null);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const openFood = useCallback((food) => setSelectedFood(food), []);
  const closeFood = useCallback(() => setSelectedFood(null), []);

  const value = useMemo(
    () => ({ cartOpen, openCart, closeCart, selectedFood, openFood, closeFood }),
    [cartOpen, openCart, closeCart, selectedFood, openFood, closeFood]
  );
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}
