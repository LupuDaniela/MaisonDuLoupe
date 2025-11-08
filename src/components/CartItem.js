import React from 'react';
import { useCart } from '../context/CartContext';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const isMenu = !!item.menu_id;
  const itemId = isMenu ? item.menu_id : item.product_id;

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId, isMenu);
    } else {
      updateQuantity(itemId, newQuantity, isMenu);
    }
  };

  const price = parseFloat(item.price) || 0;
  const quantity = parseInt(item.quantity) || 1;

  return (
    <div className="cart-item">
      {item.image_url && (
        <img src={item.image_url} alt={item.name} className="cart-item-image" />
      )}

      <div className="cart-item-details">
        <h3>{item.name}</h3>
        <p className="cart-item-price">${price.toFixed(2)} each</p>
      </div>

      <div className="cart-item-quantity">
        <button onClick={() => handleQuantityChange(quantity - 1)}>-</button>
        <span>{quantity}</span>
        <button onClick={() => handleQuantityChange(quantity + 1)}>+</button>
      </div>

      <div className="cart-item-total">
        ${(price * quantity).toFixed(2)}
      </div>

      <button
        className="cart-item-remove"
        onClick={() => removeFromCart(itemId, isMenu)}
      >
        ×
      </button>
    </div>
  );
};

export default CartItem;