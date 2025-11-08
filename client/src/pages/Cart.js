import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ordersAPI } from '../api';
import CartItem from '../components/CartItem';
import { toast } from 'react-toastify';
import '../styles/Cart.css';

const Cart = () => {
  const { cartItems, clearCart, subtotal, discount, shipping, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    const orderData = {
      items: cartItems.map((item) => ({
        product_id: item.product_id,
        menu_id: item.menu_id,
        quantity: item.quantity,
        unit_price: item.price,
      })),
      totalBeforeDiscount: subtotal,
      discountApplied: discount,
      transportCost: shipping,
      totalFinal: total,
    };

    try {
      await ordersAPI.create(orderData);
      toast.success('Order placed successfully!');
      clearCart();
      navigate('/orders');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-page empty-cart">
        <div className="empty-cart-content">
          <h1>Your Cart is Empty</h1>
          <p>Add some delicious items to get started!</p>
          <button className="btn-primary" onClick={() => navigate('/menu')}>
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <div className="cart-items-section">
          <h1>Shopping Cart</h1>
          <div className="cart-items-list">
            {cartItems.map((item, index) => (
              <CartItem key={index} item={item} />
            ))}
          </div>
        </div>

        <div className="cart-summary">
          <h2>Order Summary</h2>

          <div className="delivery-info">
            <h3>Delivery Address</h3>
            <p>{user?.deliveryAddress || 'No address provided'}</p>
          </div>

          <div className="summary-details">
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            {discount > 0 && (
              <div className="summary-row discount">
                <span>Discount:</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            )}

            <div className="summary-row">
              <span>Shipping:</span>
              <span>${shipping.toFixed(2)}</span>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-row total">
              <span>Total:</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <button className="btn-checkout" onClick={handleCheckout}>
            Place Order
          </button>

          <button className="btn-clear-cart" onClick={clearCart}>
            Clear Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;