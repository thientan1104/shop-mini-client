import {createContext} from "react";
import type {Product} from "../data/products";
import type {CartItem} from "../utils/cart";
export type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  add: (product: Product, quantity?: number) => void;
  changeQuantity: (id: number, quantity: number) => void;
  remove: (id: number) => void;
  clear: () => void;
  syncProducts: (products: Product[]) => void;
};
export const CartContext = createContext<CartContextValue | null>(null);
