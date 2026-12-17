import { createContext, useContext } from "react";
import type { Site, Product } from "../data/site";
import type { Cart } from "../utils/cart";
export type Shop = {
  s: Site;
  setSite: (s: Site) => void;
  t: (s: string) => string;
  cart: Cart;
  update: (p?: Product, n?: number, add?: boolean) => void;
  wa: (msg?: string) => string;
};
export const Context = createContext<Shop>(null!);
export const useShop = () => useContext(Context);
