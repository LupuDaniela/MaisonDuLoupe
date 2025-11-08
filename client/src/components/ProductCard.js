import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const ProductCard = ({ product, isMenu = false }) => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    if (!product.is_available) {
      toast.error('This item is currently unavailable');
      return;
    }

    const cartItem = {
      product_id: isMenu ? null : product.product_id,
      menu_id: isMenu ? product.menu_id : null,
      name: product.product_name || product.menu_name,
      price: product.price || product.final_price,
      quantity: quantity,
      image_url: product.image_url,
    };

    addToCart(cartItem);
    setQuantity(1);
  };

  return (
    <div className="product-card">
      {product.image_url && (
        <div className="product-image">
          <img src={product.image_url} alt={product.product_name || product.menu_name} />
        </div>
      )}
      
      <div className="product-details">
        <h3>{product.product_name || product.menu_name}</h3>
        
        {product.description && (
          <p className="product-description">{product.description}</p>
        )}

        {product.allergens && product.allergens.length > 0 && (
          <div className="allergens">
            <strong>Allergens:</strong>{' '}
            {product.allergens.map((a) => a.name).join(', ')}
          </div>
        )}

        {isMenu && product.products && product.products.length > 0 && (
          <div className="menu-products">
            <strong>Includes:</strong>
            <ul>
              {product.products.map((p, idx) => (
                <li key={idx}>
                  {p.product_name} ({p.quantity_in_menu}g)
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="product-footer">
          <div className="price">
            ${(product.price || product.final_price).toFixed(2)}
          </div>

          {product.is_available ? (
            <div className="quantity-controls">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                -
              </button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)}>
                +
              </button>
            </div>
          ) : (
            <span className="unavailable">Unavailable</span>
          )}

          <button
            className="btn-add-cart"
            onClick={handleAddToCart}
            disabled={!product.is_available}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;