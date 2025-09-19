// /context/CartContext.tsx
import React, { createContext, ReactNode, useContext, useState } from "react";
import { BillItem } from "../utils/sheets";

type CartContextType = {
  menu: BillItem[];
  setMenu: React.Dispatch<React.SetStateAction<BillItem[]>>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [menu, setMenu] = useState<BillItem[]>([]);
  return <CartContext.Provider value={{ menu, setMenu }}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
};
