import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import '../styles/Modal.css';

const EditProduct = ({ isOpen, onClose, onSuccess, product }) => {
  const [formData, setFormData] = useState({
    productName: '',
    description: '',
    price: '',
    stockQuantity: '',
    portionQuantity: '',
    categoryId: '',
    imageUrl: '',
    allergens: [],
    isAvailable: true
  });

  const [categories, setCategories] = useState([]);
  const [allergens, setAllergens] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [imageSource, setImageSource] = useState('url');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
      fetchAllergens();
    }
  }, [isOpen]); 

  useEffect(() => {
    if (isOpen && product) {
      setFormData({
        productName: product.product_name || '',
        description: product.description || '',
        price: product.price || '',
        stockQuantity: product.stock_quantity || '',
        portionQuantity: product.portion_quantity || '',
        categoryId: product.category_id || '',
        imageUrl: product.image_url || '',
        allergens: product.allergens?.map(a => a.allergen_id) || [],
        isAvailable: product.is_available !== false
      });
      
      setPreviewUrl(product.image_url || '');
    }
  }, [isOpen, product]);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/categories');
      console.log('📦 Categories response:', response.data);
      
      const categoriesData = response.data.categories || response.data.data || response.data;
      
      if (Array.isArray(categoriesData)) {
        setCategories(categoriesData);
        console.log('✅ Categories loaded:', categoriesData.length);
      } else {
        console.error('❌ Categories is not an array:', categoriesData);
        setCategories([]);
        toast.error('Invalid categories data format');
      }
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
      toast.error('Failed to load categories');
      setCategories([]);
    }
  };

  const fetchAllergens = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/allergens');
      console.log('📦 Allergens response:', response.data);
      
      const allergensData = response.data.allergens || response.data.data || response.data;
      
      if (Array.isArray(allergensData)) {
        setAllergens(allergensData);
        console.log('✅ Allergens loaded:', allergensData.length);
      } else {
        console.error('❌ Allergens is not an array:', allergensData);
        setAllergens([]);
        toast.error('Invalid allergens data format');
      }
    } catch (error) {
      console.error('❌ Error fetching allergens:', error);
      toast.error('Failed to load allergens');
      setAllergens([]);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const handleAllergenToggle = (allergenId) => {
    setFormData(prev => ({
      ...prev,
      allergens: prev.allergens.includes(allergenId)
        ? prev.allergens.filter(id => id !== allergenId)
        : [...prev.allergens, allergenId]
    }));
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }

      if (file.size > 5242880) {
        toast.error('Image size must be less than 5MB');
        return;
      }

      setSelectedFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async () => {
    if (!selectedFile) return null;

    setUploading(true);
    const uploadFormData = new FormData();
    uploadFormData.append('image', selectedFile);

    try {
      const response = await axios.post(
        'http://localhost:5000/api/upload',
        uploadFormData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      return response.data.imageUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.productName || !formData.price || !formData.categoryId) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      let finalImageUrl = formData.imageUrl;
      
      if (imageSource === 'upload' && selectedFile) {
        const uploadedUrl = await uploadImage();
        if (uploadedUrl) {
          finalImageUrl = uploadedUrl;
        } else {
          setLoading(false);
          return;
        }
      }

      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/products/${product.product_id}`,
        {
          productName: formData.productName,
          description: formData.description,
          price: parseFloat(formData.price),
          stockQuantity: parseInt(formData.stockQuantity) || 0,
          portionQuantity: parseInt(formData.portionQuantity) || 0,
          categoryId: parseInt(formData.categoryId),
          imageUrl: finalImageUrl,
          allergens: formData.allergens,
          isAvailable: formData.isAvailable
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success('Product updated successfully!');
      
      setSelectedFile(null);
      onSuccess && onSuccess();
      onClose();
    } catch (error) {
      console.error('Error updating product:', error);
      toast.error(error.response?.data?.message || 'Failed to update product');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !product) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Product</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="edit-productName">Product Name *</label>
              <input
                type="text"
                id="edit-productName"
                name="productName"
                value={formData.productName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-categoryId">Category *</label>
              <select
                id="edit-categoryId"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat.category_id} value={cat.category_id}>
                    {cat.category_name || cat.name}
                  </option>
                ))}
              </select>
              {categories.length === 0 && (
                <small style={{ color: '#e74c3c' }}>Loading categories...</small>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="edit-description">Description</label>
            <textarea
              id="edit-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="edit-price">Price ($) *</label>
              <input
                type="number"
                id="edit-price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                step="0.01"
                min="0"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-stockQuantity">Stock Quantity</label>
              <input
                type="number"
                id="edit-stockQuantity"
                name="stockQuantity"
                value={formData.stockQuantity}
                onChange={handleChange}
                min="0"
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-portionQuantity">Portion Quantity (g)</label>
              <input
                type="number"
                id="edit-portionQuantity"
                name="portionQuantity"
                value={formData.portionQuantity}
                onChange={handleChange}
                min="0"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="checkbox-label" htmlFor="edit-isAvailable">
              <input
                type="checkbox"
                id="edit-isAvailable"
                name="isAvailable"
                checked={formData.isAvailable}
                onChange={handleChange}
              />
              <span>Product Available</span>
            </label>
          </div>

          <div className="form-group">
            <label>Image Source</label>
            <div className="image-source-selector">
              <label className="radio-label" htmlFor="edit-imageSource-url">
                <input
                  type="radio"
                  id="edit-imageSource-url"
                  name="imageSource"
                  value="url"
                  checked={imageSource === 'url'}
                  onChange={(e) => setImageSource(e.target.value)}
                />
                <span>Image URL</span>
              </label>
              <label className="radio-label" htmlFor="edit-imageSource-upload">
                <input
                  type="radio"
                  id="edit-imageSource-upload"
                  name="imageSource"
                  value="upload"
                  checked={imageSource === 'upload'}
                  onChange={(e) => setImageSource(e.target.value)}
                />
                <span>Upload from Computer</span>
              </label>
            </div>
          </div>

          {imageSource === 'url' ? (
            <div className="form-group">
              <label htmlFor="edit-imageUrl">Image URL</label>
              <input
                type="url"
                id="edit-imageUrl"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
              />
            </div>
          ) : (
            <div className="form-group">
              <label htmlFor="edit-productImage">Upload New Image</label>
              <input
                type="file"
                id="edit-productImage"
                name="productImage"
                accept="image/*"
                onChange={handleFileSelect}
                className="file-input"
              />
              {previewUrl && (
                <div className="image-preview">
                  <img src={previewUrl} alt="Preview" />
                </div>
              )}
            </div>
          )}

          <div className="form-group">
            <label>Allergens</label>
            {allergens.length === 0 ? (
              <small style={{ color: '#e74c3c' }}>Loading allergens...</small>
            ) : (
              <div className="allergens-checkbox-list">
                {allergens.map(allergen => (
                  <label 
                    key={allergen.allergen_id} 
                    className="checkbox-label"
                    htmlFor={`edit-allergen-${allergen.allergen_id}`}
                  >
                    <input
                      type="checkbox"
                      id={`edit-allergen-${allergen.allergen_id}`}
                      name={`edit-allergen-${allergen.allergen_id}`}
                      checked={formData.allergens.includes(allergen.allergen_id)}
                      onChange={() => handleAllergenToggle(allergen.allergen_id)}
                    />
                    {allergen.name}
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-primary" 
              disabled={loading || uploading || categories.length === 0}
            >
              {loading || uploading ? 'Updating...' : 'Update Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProduct;