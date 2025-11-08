import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { reservationsAPI } from '../api';
import ReservationForm from '../components/ReservationForm';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import '../styles/Reservations.css';

const Reservations = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  const userRole = user?.role || localStorage.getItem('userRole') || 'guest';
  const isEmployee = userRole === 'employee';

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const response = isEmployee
        ? await reservationsAPI.getAll()
        : await reservationsAPI.getMyReservations();

      setReservations(response.data.data || response.data);
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to load reservations';
      toast.error(errorMsg);
      console.error('Fetch reservations error:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        fullError: error
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleCancelReservation = async (reservationId) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) {
      return;
    }

    try {
      await reservationsAPI.cancel(reservationId);
      toast.success('Reservation cancelled successfully');
      fetchReservations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel reservation');
    }
  };

  const handleUpdateStatus = async (reservationId, newStatus) => {
    try {
      await reservationsAPI.update(reservationId, { status: newStatus });
      toast.success(`Reservation ${newStatus} successfully`);
      fetchReservations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update reservation');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#ffa500';
      case 'confirmed':
        return '#4caf50';
      case 'cancelled':
        return '#f44336';
      default:
        return '#757575';
    }
  };

  const filteredReservations = reservations.filter((reservation) => {
    if (filterStatus === 'all') return true;
    return reservation.status === filterStatus;
  });

  return (
    <div className="reservations-page">
      <div className="reservations-container">
        {!isEmployee && (
          <div className="reservations-form-section">
            <ReservationForm onSuccess={fetchReservations} />
          </div>
        )}

        <div className="reservations-list-section">
          <div className="reservations-header">
            <h2>{isEmployee ? 'All Reservations' : 'My Reservations'}</h2>

            {reservations.length > 0 && (
              <div className="filter-buttons">
                <button
                  className={filterStatus === 'all' ? 'active' : ''}
                  onClick={() => setFilterStatus('all')}
                >
                  All ({reservations.length})
                </button>
                <button
                  className={filterStatus === 'pending' ? 'active' : ''}
                  onClick={() => setFilterStatus('pending')}
                >
                  Pending ({reservations.filter(r => r.status === 'pending').length})
                </button>
                <button
                  className={filterStatus === 'confirmed' ? 'active' : ''}
                  onClick={() => setFilterStatus('confirmed')}
                >
                  Confirmed ({reservations.filter(r => r.status === 'confirmed').length})
                </button>
                <button
                  className={filterStatus === 'cancelled' ? 'active' : ''}
                  onClick={() => setFilterStatus('cancelled')}
                >
                  Cancelled ({reservations.filter(r => r.status === 'cancelled').length})
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
              <p>Loading reservations...</p>
            </div>
          ) : filteredReservations.length === 0 ? (
            <p className="no-reservations">
              {filterStatus === 'all'
                ? 'No reservations yet'
                : `No ${filterStatus} reservations`}
            </p>
          ) : (
            <div className="reservations-list">
              {filteredReservations.map((reservation) => (
                <div key={reservation.reservation_id} className="reservation-card">
                  <div className="reservation-header">
                    <div>
                      <h3>
                        {format(new Date(reservation.reservation_date), 'PPP')}
                      </h3>
                      <p className="reservation-time">
                        {format(new Date(reservation.reservation_date), 'p')}
                      </p>
                    </div>
                    <div
                      className="reservation-status"
                      style={{ backgroundColor: getStatusColor(reservation.status) }}
                    >
                      {reservation.status.toUpperCase()}
                    </div>
                  </div>

                  <div className="reservation-details">
                    {isEmployee && (
                      <p>
                        <strong>Client:</strong> {reservation.user_name || 'Unknown'}
                        <br />
                        <strong>Email:</strong> {reservation.user_email || 'N/A'}
                        <br />
                        <strong>Phone:</strong> {reservation.user_phone || 'N/A'}
                      </p>
                    )}
                    <p>
                      <strong>Guests:</strong> {reservation.guests}
                    </p>
                    {reservation.notes && (
                      <p>
                        <strong>Notes:</strong> {reservation.notes}
                      </p>
                    )}
                  </div>

                  <div className="reservation-actions">
                    {!isEmployee && (reservation.status === 'pending' || reservation.status === 'confirmed') && (
                      <button
                        className="btn-cancel"
                        onClick={() => handleCancelReservation(reservation.reservation_id)}
                      >
                        Cancel Reservation
                      </button>
                    )}

                    {isEmployee && (
                      <div className="employee-actions">
                        {reservation.status === 'pending' && (
                          <button
                            className="btn-confirm"
                            onClick={() => handleUpdateStatus(reservation.reservation_id, 'confirmed')}
                          >
                            Confirm
                          </button>
                        )}
                        {(reservation.status === 'pending' || reservation.status === 'confirmed') && (
                          <button
                            className="btn-cancel"
                            onClick={() => handleUpdateStatus(reservation.reservation_id, 'cancelled')}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reservations;
