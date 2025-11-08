import React, { useState } from 'react';
import { reservationsAPI } from '../api';
import { toast } from 'react-toastify';

const ReservationForm = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    reservationDate: '',
    guests: 2,
    notes: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await reservationsAPI.create(formData);
      toast.success('Reservation created successfully!');
      setFormData({
        reservationDate: '',
        guests: 2,
        notes: '',
      });
      if (onSuccess) onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create reservation');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <form className="reservation-form" onSubmit={handleSubmit}>
      <h2>Make a Reservation</h2>

      <div className="form-group">
        <label htmlFor="reservationDate">Date & Time *</label>
        <input
          type="datetime-local"
          id="reservationDate"
          name="reservationDate"
          value={formData.reservationDate}
          onChange={handleChange}
          min={today}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="guests">Number of Guests *</label>
        <input
          type="number"
          id="guests"
          name="guests"
          value={formData.guests}
          onChange={handleChange}
          min="1"
          max="20"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="notes">Special Requests</label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows="4"
          placeholder="Any dietary restrictions or special requirements..."
        />
      </div>

      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? 'Submitting...' : 'Reserve Table'}
      </button>
    </form>
  );
};

export default ReservationForm;