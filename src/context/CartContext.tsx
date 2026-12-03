import { createContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Product } from "../data/products";
import type { CartItem } from "../utils/cart";
import { addToCart, calcTotal, countItems, removeFromCart, updateQuantity } from "../utils/cart";
export type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  add: (product: Product, quantity?: number) => void;
  changeQuantity: (id: number, quantity: number) => void;
  remove: (id: number) => void;
  clear: () => void;
};
export const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "shopmini-cart";
function loadCart(): CartItem[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as CartItem[];
    return Array.isArray(saved) ? saved.filter((item) =>
      item?.product?.stock > 0 && Number.isInteger(item.quantity) &&
      item.quantity > 0 && item.quantity <= item.product.stock) : [];
  } catch { return []; }
}
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }, [items]);
  const value: CartContextValue = {
    items, count: countItems(items), total: calcTotal(items),
    add: (product, quantity = 1) => setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id)?.quantity ?? 0;
      if (!Number.isInteger(quantity) || quantity < 1 || existing + quantity > product.stock) return prev;
      return addToCart(prev, product, quantity);
    }),
    changeQuantity: (id, quantity) => setItems((prev) => {
      const item = prev.find((entry) => entry.product.id === id);
      if (!item || !Number.isInteger(quantity) || quantity > item.product.stock) return prev;
      return updateQuantity(prev, id, quantity);
    }),
    remove: (id) => setItems((prev) => removeFromCart(prev, id)),
    clear: () => setItems([]),
  };
  return <CartContext value={value}>{children}</CartContext>;
}
