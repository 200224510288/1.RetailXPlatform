'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api-client';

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

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeUserId, setActiveUserId] = useState<string>('USR-1001');

  // Load customer cart directly from local DynamoDB database table smartretailx-user-profiles
  const fetchCartFromDynamoDB = async (userId: string) => {
    try {
      const res = await apiRequest<{ status: string; cart: CartItem[] }>(`/users/${userId}/cart`);
      if (res && Array.isArray(res.cart)) {
        setCart(res.cart);
        console.log(`🛒 Loaded ${res.cart.length} items from DynamoDB cart for ${userId}`);
      }
    } catch (err) {
      console.warn('DynamoDB cart fetch notice:', err);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const uId = localStorage.getItem('user_id') || localStorage.getItem('user_email') || 'USR-1001';
      setActiveUserId(uId);
      fetchCartFromDynamoDB(uId);
    }
  }, []);

  // Save cart changes directly to DynamoDB
  const syncCartToDynamoDB = async (uId: string, updatedCart: CartItem[]) => {
    try {
      await apiRequest(`/users/${uId}/cart`, {
        method: 'PUT',
        body: JSON.stringify({ items: updatedCart })
      });
      console.log(`🛒 Saved ${updatedCart.length} cart items directly into DynamoDB for customer ${uId}`);
    } catch (err) {
      console.warn('DynamoDB cart sync notice:', err);
    }
  };

  const addToCart = (product: Omit<CartItem, 'quantity'>, quantityToAdd = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      let updated: CartItem[];
      if (existing) {
        updated = prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantityToAdd } : item
        );
      } else {
        updated = [...prev, { ...product, quantity: quantityToAdd }];
      }
      syncCartToDynamoDB(activeUserId, updated);
      return updated;
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      syncCartToDynamoDB(activeUserId, updated);
      return updated;
    });
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) => {
      const updated = prev.map((item) => (item.id === id ? { ...item, quantity } : item));
      syncCartToDynamoDB(activeUserId, updated);
      return updated;
    });
  };

  const clearCart = () => {
    setCart([]);
    if (typeof window !== 'undefined') {
      const uId = localStorage.getItem('user_id') || localStorage.getItem('user_email') || 'USR-1001';
      apiRequest(`/users/${uId}/cart`, { method: 'DELETE' }).catch(() => {});
    }
  };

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
