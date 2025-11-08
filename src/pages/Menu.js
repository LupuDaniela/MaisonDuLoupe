import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import AddCategoryModal from '../components/AddCategory';
import AddAllergenModal from '../components/AddAllergen';
import AddProductModal from '../components/AddProduct';
import EditProductModal from '../components/EditProduct';
import '../styles/Menu.css';

const Menu = () => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showAllergenModal, setShowAllergenModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const userRole = user?.role || localStorage.getItem('userRole') || 'guest';

  console.log('👤 Current user:', user);
  console.log('🎭 Current role:', userRole);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam && categories.length > 0) {
      const category = categories.find(cat =>
        cat.category_name.toLowerCase() === categoryParam.toLowerCase()
      );
      if (category) {
        setSelectedCategory(category.category_id.toString());
      }
    }
  }, [searchParams, categories]);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/products');
      console.log('📦 Products response:', response.data);
      
      let productsData = response.data.data || response.data.products || response.data;
      
      if (!Array.isArray(productsData)) {
        console.error('❌ Products is not an array:', productsData);
        productsData = [];
      }
      
      setProducts(productsData);
      console.log('✅ Products set:', productsData.length, 'items');
    } catch (error) {
      console.error('❌ Error fetching products:', error);
      toast.error('Failed to load products');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/categories');
      console.log('📦 Categories response:', response.data);
      
      let categoriesData = response.data.data || response.data.categories || response.data;
      
      if (!Array.isArray(categoriesData)) {
        console.error('❌ Categories is not an array:', categoriesData);
        categoriesData = [];
      }
      
      setCategories(categoriesData);
      console.log('✅ Categories set:', categoriesData.length, 'items');
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
      setCategories([]);
    }
  };

  const handleAddToCart = (product) => {
    if (userRole !== 'client') {
      toast.warning('Please login as a client to add items to cart');
      return;
    }

    const cartItem = {
      product_id: product.product_id,
      name: product.product_name,
      price: product.price,
      quantity: 1,
      image_url: product.image_url
    };

    addToCart(cartItem);
    toast.success(`${product.product_name} added to cart!`);
  };

  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setShowEditModal(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `http://localhost:5000/api/products/${productId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success('Product deleted successfully!');
      fetchProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error(error.response?.data?.message || 'Failed to delete product');
    }
  };

  const getFilteredProducts = () => {
    if (!Array.isArray(products)) {
      console.error('❌ Products is not an array!');
      return [];
    }

    if (selectedCategory === 'all') {
      return products;
    }

    return products.filter(p => 
      p.category_id === parseInt(selectedCategory)
    );
  };

  const filteredProducts = getFilteredProducts();

  console.log('🔍 Filtered products:', filteredProducts.length, 'items');

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading menu...</p>
      </div>
    );
  }

  return (
    <div className="menu-page">
      <div className="menu-header">
        <h1>Our Menu</h1>
        <p>Discover our exquisite selection of culinary masterpieces</p>
      </div>

      {userRole === 'employee' && (
        <div className="employee-actions">
          <h2>👨‍💼 Restaurant Management</h2>
          <p className="employee-notice">✅ You are logged in as an Employee</p>
          <div className="management-buttons">
            <button 
              className="btn-primary" 
              onClick={() => setShowProductModal(true)}
            >
              ➕ Add Product
            </button>
            <button 
              className="btn-primary" 
              onClick={() => setShowCategoryModal(true)}
            >
              ➕ Add Category
            </button>
            <button 
              className="btn-primary" 
              onClick={() => setShowAllergenModal(true)}
            >
              ➕ Add Allergen
            </button>
          </div>
        </div>
      )}

      <div className="category-filter">
        <button
          className={selectedCategory === 'all' ? 'active' : ''}
          onClick={() => setSelectedCategory('all')}
        >
          All ({products.length})
        </button>
        {Array.isArray(categories) && categories.map(cat => {
          const count = products.filter(p => p.category_id === cat.category_id).length;
          return (
            <button
              key={cat.category_id}
              className={selectedCategory === cat.category_id?.toString() ? 'active' : ''}
              onClick={() => setSelectedCategory(cat.category_id?.toString() || 'all')}
            >
              {cat.category_name || cat.name} ({count})
            </button>
          );
        })}
      </div>

      <div className="products-grid">
        {!Array.isArray(filteredProducts) ? (
          <div className="error-message">
            <p>❌ Error: Products data is invalid</p>
            <button onClick={fetchProducts} className="btn-primary">
              Retry Loading Products
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="no-products">
            <p>No products found in this category</p>
            {userRole === 'employee' && (
              <button 
                onClick={() => setShowProductModal(true)} 
                className="btn-primary"
              >
                Add First Product
              </button>
            )}
          </div>
        ) : (
          filteredProducts.map(product => (
            <div key={product.product_id} className="product-card">
              <div className="product-image">
                <img 
                  src={product.image_url || 'https://via.placeholder.com/300x200?text=No+Image'} 
                  alt={product.product_name || 'Product'}
                  loading="lazy"
                  onError={(e) => {
                    if (e.target.src !== 'https://via.placeholder.com/300x200?text=No+Image') {
                      e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                    }
                  }}
                />
              </div>
              
              <div className="product-info">
                <h3>{product.product_name}</h3>
                
                {product.description && (
                  <p className="product-description">{product.description}</p>
                )}

                {product.allergens && Array.isArray(product.allergens) && product.allergens.length > 0 && (
                  <div className="product-allergens">
                    <span className="allergens-label">🌾 Allergens:</span>
                    <span className="allergens-list">
                      {product.allergens.map(a => a.name).join(', ')}
                    </span>
                  </div>
                )}

                <div className="product-footer">
                  <div className="product-price">
                    ${parseFloat(product.price).toFixed(2)}
                  </div>

                  <div className="product-actions">
                    {userRole === 'client' && (
                      <button
                        onClick={() => handleAddToCart(product)}
                        className="btn-add-cart"
                        disabled={!product.is_available}
                      >
                        {product.is_available ? '🛒 Add to Cart' : 'Unavailable'}
                      </button>
                    )}

                    {userRole === 'employee' && (
                      <div className="employee-product-actions">
                        <button
                          onClick={() => handleEditProduct(product)}
                          className="btn-edit"
                          title="Edit Product"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.product_id)}
                          className="btn-delete"
                          title="Delete Product"
                        >
                          🗑️
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <AddCategoryModal
        isOpen={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        onSuccess={fetchCategories}
      />

      <AddAllergenModal
        isOpen={showAllergenModal}
        onClose={() => setShowAllergenModal(false)}
        onSuccess={() => toast.success('Allergen added!')}
      />

      <AddProductModal
        isOpen={showProductModal}
        onClose={() => setShowProductModal(false)}
        onSuccess={fetchProducts}
      />

      <EditProductModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedProduct(null);
        }}
        onSuccess={fetchProducts}
        product={selectedProduct}
      />
    </div>
  );
};

export default Menu;