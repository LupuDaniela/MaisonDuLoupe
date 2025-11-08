import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import '../styles/Modal.css';

const AddAllergen = ({ isOpen, onClose, onSuccess }) => {
  const [allergenName, setAllergenName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!allergenName.trim()) {
      toast.error('Allergen name is required');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        'http://localhost:5000/api/allergens',
        { name: allergenName.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success('Allergen added successfully!');
      setAllergenName('');
      onSuccess && onSuccess();
      onClose();
    } catch (error) {
      console.error('Error adding allergen:', error);
      toast.error(error.response?.data?.message || 'Failed to add allergen');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Allergen</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="allergenName">Allergen Name *</label>
            <input
              type="text"
              id="allergenName"
              value={allergenName}
              onChange={(e) => setAllergenName(e.target.value)}
              placeholder="e.g., Gluten, Nuts, Dairy"
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Adding...' : 'Add Allergen'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAllergen;