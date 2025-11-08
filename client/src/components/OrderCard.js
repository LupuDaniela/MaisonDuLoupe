import React from 'react';
import { format } from 'date-fns';
import '../styles/OrderCard.css';

const OrderCard = ({ order, isEmployee, onCancel, onUpdateStatus }) => {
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

  const frontendStatus = mapDbToFrontend(order.status);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#ffa500';
      case 'confirmed':
        return '#2196f3';
      case 'in_delivery':
        return '#9c27b0';
      case 'delivered':
        return '#4caf50';
      case 'cancelled':
        return '#f44336';
      default:
        return '#757575';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'confirmed':
        return 'Confirmed';
      case 'in_delivery':
        return 'In Delivery';
      case 'delivered':
        return 'Delivered';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    if (newStatus && newStatus !== frontendStatus) {
      onUpdateStatus(order.order_id, newStatus);
    }
  };

  return (
    <div className="order-card">
      <div className="order-header">
        <div className="order-header-left">
          <h3>Order #{order.order_id}</h3>
          <p className="order-date">
            {order.created_at ? format(new Date(order.created_at), 'PPP p') : 'N/A'}
          </p>
        </div>

        {isEmployee ? (
          <select
            className="order-status-dropdown"
            value={frontendStatus}
            onChange={handleStatusChange}
            style={{
              backgroundColor: getStatusColor(frontendStatus),
              color: 'white',
              border: 'none',
              padding: '8px 12px',
              borderRadius: '20px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="in_delivery">In Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        ) : (
          <div
            className="order-status"
            style={{ backgroundColor: getStatusColor(frontendStatus) }}
          >
            {getStatusText(frontendStatus)}
          </div>
        )}
      </div>

      {isEmployee && (
        <div className="order-customer-info">
          <h4>Customer Information</h4>
          <p>
            <strong>Name:</strong> {order.user_name || order.client_name || 'Unknown'}
          </p>
          <p>
            <strong>Email:</strong> {order.user_email || order.client_email || 'N/A'}
          </p>
          <p>
            <strong>Phone:</strong> {order.user_phone || order.client_phone || 'N/A'}
          </p>
          <p>
            <strong>Delivery Address:</strong> {order.delivery_address || 'N/A'}
          </p>
        </div>
      )}

      <div className="order-items">
        <h4>Order Items</h4>
        {order.items && order.items.length > 0 ? (
          <ul>
            {order.items.map((item, index) => (
              <li key={index}>
                <span className="item-name">
                  {item.product_name || item.menu_name || 'Item'}
                </span>
                <span className="item-quantity">x{item.quantity}</span>
                <span className="item-price">
                  ${parseFloat(item.unit_price || item.price || 0).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="no-items">No items found</p>
        )}
      </div>

      <div className="order-summary">
        <div className="summary-row">
          <span>Subtotal:</span>
          <span>${parseFloat(order.total_before_discount || 0).toFixed(2)}</span>
        </div>
        {order.discount_applied > 0 && (
          <div className="summary-row discount">
            <span>Discount:</span>
            <span>-${parseFloat(order.discount_applied || 0).toFixed(2)}</span>
          </div>
        )}
        <div className="summary-row">
          <span>Shipping:</span>
          <span>${parseFloat(order.transport_cost || 0).toFixed(2)}</span>
        </div>
        <div className="summary-row total">
          <span>Total:</span>
          <span>${parseFloat(order.total_final || 0).toFixed(2)}</span>
        </div>
      </div>

      <div className="order-actions">
        {!isEmployee && order.status === 'pending' && (
          <button
            className="btn-cancel-order"
            onClick={() => onCancel(order.order_id)}
          >
            Cancel Order
          </button>
        )}
      </div>
    </div>
  );
};

export default OrderCard;
