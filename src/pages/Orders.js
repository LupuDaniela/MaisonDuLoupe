import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ordersAPI } from '../api';
import OrderCard from '../components/OrderCard';
import { toast } from 'react-toastify';
import '../styles/Orders.css';

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  const userRole = user?.role || localStorage.getItem('userRole') || 'guest';
  const isEmployee = userRole === 'employee';

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = isEmployee
        ? await ordersAPI.getAll()
        : await ordersAPI.getMyOrders();

      setOrders(response.data.data || response.data);
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to load orders';
      toast.error(errorMsg);
      console.error('Fetch orders error:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        fullError: error
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    try {
      await ordersAPI.cancel(orderId);
      toast.success('Order cancelled successfully');
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel order');
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await ordersAPI.updateStatus(orderId, newStatus);
      toast.success(`Order status updated to ${newStatus}`);
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update order status');
    }
  };

  const mapDbToFrontend = (dbStatus) => {
    const statusMap = {
      'registered': 'pending',
      'preparing': 'confirmed',
      'shipped': 'in_delivery',
      'delivered': 'delivered',
      'cancelled': 'cancelled'
    };
    return statusMap[dbStatus] || dbStatus;
  };

  const filteredOrders = orders.filter((order) => {
    if (filterStatus === 'all') return true;
    return mapDbToFrontend(order.status) === filterStatus;
  });

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading orders...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="orders-page empty-orders">
        <div className="empty-orders-content">
          <h1>{isEmployee ? 'No Orders Yet' : 'No Orders Yet'}</h1>
          <p>
            {isEmployee
              ? 'Waiting for customers to place orders'
              : 'Start ordering to see your order history here'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="orders-container">
        <div className="orders-header">
          <h1>{isEmployee ? 'All Orders' : 'My Orders'}</h1>

          {orders.length > 0 && (
            <div className="filter-buttons">
              <button
                className={filterStatus === 'all' ? 'active' : ''}
                onClick={() => setFilterStatus('all')}
              >
                All ({orders.length})
              </button>
              <button
                className={filterStatus === 'pending' ? 'active' : ''}
                onClick={() => setFilterStatus('pending')}
              >
                Pending ({orders.filter(o => mapDbToFrontend(o.status) === 'pending').length})
              </button>
              <button
                className={filterStatus === 'confirmed' ? 'active' : ''}
                onClick={() => setFilterStatus('confirmed')}
              >
                Confirmed ({orders.filter(o => mapDbToFrontend(o.status) === 'confirmed').length})
              </button>
              <button
                className={filterStatus === 'in_delivery' ? 'active' : ''}
                onClick={() => setFilterStatus('in_delivery')}
              >
                In Delivery ({orders.filter(o => mapDbToFrontend(o.status) === 'in_delivery').length})
              </button>
              <button
                className={filterStatus === 'delivered' ? 'active' : ''}
                onClick={() => setFilterStatus('delivered')}
              >
                Delivered ({orders.filter(o => mapDbToFrontend(o.status) === 'delivered').length})
              </button>
              <button
                className={filterStatus === 'cancelled' ? 'active' : ''}
                onClick={() => setFilterStatus('cancelled')}
              >
                Cancelled ({orders.filter(o => mapDbToFrontend(o.status) === 'cancelled').length})
              </button>
            </div>
          )}
        </div>

        <div className="orders-list">
          {filteredOrders.length === 0 ? (
            <p className="no-orders">No {filterStatus !== 'all' ? filterStatus : ''} orders</p>
          ) : (
            filteredOrders.map((order) => (
              <OrderCard
                key={order.order_id}
                order={order}
                isEmployee={isEmployee}
                onCancel={handleCancelOrder}
                onUpdateStatus={handleUpdateStatus}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Orders;
