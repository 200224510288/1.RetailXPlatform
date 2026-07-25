'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  weight: string;
  image: string;
  freshnessScore: number;
  harvestTime: string;
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const initialCart: CartItem[] = [
  {
    id: 'prod-1',
    name: 'Organic Hass Avocados (Pack of 4)',
    price: 6.49,
    weight: '600g',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDFfrvGQnNr_8XJqXhW0Jlv1Fwab0DrOdz4-U54jXzetAIDPl8FJ0bxXWYEVqxpFtN2aYnujPFCXna-gRG7mcpa6N72vPrbWq8tZjtZUrAiJ5u7p86XPDqTaJ69J3ncgk65Ys9u720WW8dhVCaBhOZfjDXtpFu5MG2FlppdZglOmzFMEmGWCaMBCpCf_KQ1XOucABmXigHjE9m8lSA9klVUY0Drbv95O0O1Ig6Ixas5KSjxU4OCM3Z4ooaOaTuNouqUtLB7SBxzDB6N',
    freshnessScore: 98,
    harvestTime: 'Picked 4 hours ago',
    quantity: 2,
  },
  {
    id: 'prod-2',
    name: 'Farm Fresh Organic Strawberries',
    price: 4.99,
    weight: '400g tub',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBw_PVuTZWXjNunTPnhgFXyeCCllk-UTBJLS_tSBbIGeS6un-Je03iplJ871q2UpUYWcvOVcNdx8vmQtDFFkeoeHyT0gqO2ouNjYUq9XCjK-OZWdK5EyAMu3LU96MDQJbwSjxPUcCQhaU5hsqJ96Sk4UCZUmVJGfuqldhpayASKge0txZjw5JHa5rpxDiJBqOp_H1qf6mqVVyFcWxSFmSYO_Tn7enVtUmV444oXrcSSuaLwXKAKcLEGCzOo0LwqsC5XktwAL3x1wOqS',
    freshnessScore: 99,
    harvestTime: 'Picked 2 hours ago',
    quantity: 1,
  }
];

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(initialCart);

  const addToCart = (product: Omit<CartItem, 'quantity'>, quantityToAdd = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantityToAdd } : item
        );
      }
      return [...prev, { ...product, quantity: quantityToAdd }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) => prev.map((item) => (item.id === id ? { ...item, quantity } : item)));
  };

  const clearCart = () => setCart([]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
