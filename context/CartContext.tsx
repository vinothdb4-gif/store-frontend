"use client";

import { createContext, useContext, useReducer, ReactNode, useEffect } from "react";
import { CartItem, type Garment } from "@/lib/types";

interface CartContextType {
  items: CartItem[];
  addItem: (garment: Garment, startDate: Date, endDate: Date) => Promise<boolean>;
  removeItem: (garmentId: string) => void;
  updateDates: (garmentId: string, startDate: Date, endDate: Date) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getSubtotal: () => number;
  getEstimatedDelivery: () => number;
  getTotal: () => number;
  isInCart: (garmentId: string) => boolean;
  getCartItem: (garmentId: string) => CartItem | undefined;
}

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "REMOVE_ITEM"; payload: string }
  | { type: "UPDATE_DATES"; payload: { garmentId: string; startDate: Date; endDate: Date; rentalDays: number } }
  | { type: "CLEAR_CART" }
  | { type: "SET_ITEMS"; payload: CartItem[] };

const CartContext = createContext<CartContextType | null>(null);

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM":
      // Check if item already exists
      const existingIndex = state.items.findIndex(item => item.garment_id === action.payload.garment_id);
      if (existingIndex >= 0) {
        const newItems = [...state.items];
        newItems[existingIndex] = action.payload;
        return { items: newItems };
      }
      return { items: [...state.items, action.payload] };

    case "REMOVE_ITEM":
      return { items: state.items.filter(item => item.garment_id !== action.payload) };

    case "UPDATE_DATES":
      return {
        items: state.items.map(item =>
          item.garment_id === action.payload.garmentId
            ? {
                ...item,
                start_date: action.payload.startDate.toISOString(),
                end_date: action.payload.endDate.toISOString(),
                rental_days: action.payload.rentalDays,
              }
            : item
        ),
      };

    case "CLEAR_CART":
      return { items: [] };

    case "SET_ITEMS":
      return { items: action.payload };

    default:
      return state;
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  // Persist cart to localStorage
  useEffect(() => {
    const saved = localStorage.getItem("drs_cart");
    if (saved) {
      try {
        const items = JSON.parse(saved);
        dispatch({ type: "SET_ITEMS", payload: items });
      } catch {
        // Ignore parse errors
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("drs_cart", JSON.stringify(state.items));
  }, [state.items]);

  const addItem = async (garment: Garment, startDate: Date, endDate: Date): Promise<boolean> => {
    // In a real app, this would call the backend to reserve stock
    // For now, just add to local cart
    const rentalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    const item: CartItem = {
      garment_id: garment.id,
      garment_name: garment.name,
      garment_sku: garment.sku,
      garment_image: garment.images?.[0],
      rental_price_per_day: garment.rental_price_per_day,
      deposit_amount: garment.deposit_amount,
      tier: garment.tier,
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      rental_days: rentalDays,
      added_at: new Date().toISOString(),
    };

    dispatch({ type: "ADD_ITEM", payload: item });
    return true;
  };

  const removeItem = (garmentId: string) => {
    dispatch({ type: "REMOVE_ITEM", payload: garmentId });
  };

  const updateDates = (garmentId: string, startDate: Date, endDate: Date) => {
    const rentalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    dispatch({ type: "UPDATE_DATES", payload: { garmentId, startDate, endDate, rentalDays } });
  };

  const clearCart = () => {
    dispatch({ type: "CLEAR_CART" });
  };

  const getTotalItems = () => state.items.length;

  const getSubtotal = () => {
    return state.items.reduce((sum, item) => {
      return sum + item.rental_price_per_day * item.rental_days;
    }, 0);
  };

  const getEstimatedDelivery = () => {
    // Simple delivery estimation - in real app would call delivery API
    const subtotal = getSubtotal();
    if (subtotal >= 150) return 0;
    return 25; // Base delivery fee
  };

  const getTotal = () => {
    return getSubtotal() + getEstimatedDelivery();
  };

  const isInCart = (garmentId: string) => {
    return state.items.some(item => item.garment_id === garmentId);
  };

  const getCartItem = (garmentId: string) => {
    return state.items.find(item => item.garment_id === garmentId);
  };

  const value: CartContextType = {
    items: state.items,
    addItem,
    removeItem,
    updateDates,
    clearCart,
    getTotalItems,
    getSubtotal,
    getEstimatedDelivery,
    getTotal,
    isInCart,
    getCartItem,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}