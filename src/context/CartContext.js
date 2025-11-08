import React, { createContext, useState, useContext, useEffect } from 'react';
import { toast } from 'react-toastify';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const storedCart = localStorage.getItem('cart');
    if (storedCart) {
      setCartItems(JSON.parse(storedCart));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (item) => {
    const existingItem = cartItems.find(
      (cartItem) => 
        cartItem.product_id === item.product_id && 
        cartItem.menu_id === item.menu_id
    );

    if (existingItem) {
      setCartItems(
        cartItems.map((cartItem) =>
          cartItem.product_id === item.product_id && 
          cartItem.menu_id === item.menu_id
            ? { ...cartItem, quantity: cartItem.quantity + item.quantity }
            : cartItem
        )
      );
      toast.success('Quantity updated in cart');
    } else {
      setCartItems([...cartItems, item]);
      toast.success('Added to cart');
    }
  };

  const removeFromCart = (itemId, isMenu = false) => {
    setCartItems(
      cartItems.filter((item) =>
        isMenu
          ? item.menu_id !== itemId
          : item.product_id !== itemId
      )
    );
    toast.info('Removed from cart');
  };

  const updateQuantity = (itemId, quantity, isMenu = false) => {
    if (quantity <= 0) {
      removeFromCart(itemId, isMenu);
      return;
    }

    setCartItems(
      cartItems.map((item) =>
        isMenu
          ? item.menu_id === itemId
            ? { ...item, quantity }
            : item
          : item.product_id === itemId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('cart');
    toast.info('Cart cleared');
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (parseFloat(item.price) || 0) * (parseInt(item.quantity) || 0),
    0
  );

  const discountThreshold = 100;
  const shippingFee = 15;
  const freeShippingThreshold = 70;
  const discountPercent = 10;

  let discount = 0;
  if (subtotal >= discountThreshold) {
    discount = (subtotal * discountPercent) / 100;
  }

  const afterDiscount = subtotal - discount;
  const shipping = afterDiscount < freeShippingThreshold ? shippingFee : 0;
  const total = afterDiscount + shipping;

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartCount: cartItems.length,
    subtotal,
    discount,
    shipping,
    total,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};