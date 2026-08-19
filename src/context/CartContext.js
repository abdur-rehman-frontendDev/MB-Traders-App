import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const EMPTY = { items: [], subTotal: 0, deliveryCharges: 0, total: 0 };

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY);
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest('/cart');
      setCart(data);
    } catch (err) {
      console.log('Failed to load cart:', err.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (product, weight, qty = 1) => {
    const data = await apiRequest('/cart', {
      method: 'POST',
      body: { productId: product.id, weightLabel: weight.label, qty },
    });
    setCart(data);
  };

  // item is the full cart item object (has ._id, .qty, etc.)
  const updateQty = async (item, delta) => {
    const newQty = item.qty + delta;
    const data = await apiRequest(`/cart/${item._id}`, {
      method: 'PUT',
      body: { qty: newQty },
    });
    setCart(data);
  };

  const removeItem = async (item) => {
    const data = await apiRequest(`/cart/${item._id}`, { method: 'DELETE' });
    setCart(data);
  };

  const clearCart = async () => {
    const data = await apiRequest('/cart', { method: 'DELETE' });
    setCart(data);
  };

  // Places the order server-side from whatever is currently in the cart,
  // then refreshes local state (the backend empties the cart on success).
  const placeOrder = async ({ paymentMethod, addressLine, contactName, contactPhone }) => {
    const data = await apiRequest('/orders', {
      method: 'POST',
      body: { paymentMethod, addressLine, contactName, contactPhone },
    });
    setCart(EMPTY);
    return data.order;
  };

  const itemCount = cart.items.reduce((sum, i) => sum + i.qty, 0);

  const value = {
    items: cart.items,
    subTotal: cart.subTotal,
    deliveryCharges: cart.deliveryCharges,
    total: cart.total,
    itemCount,
    loading,
    addToCart,
    updateQty,
    removeItem,
    clearCart,
    placeOrder,
    refreshCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
