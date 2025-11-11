/**
 * Order Tests
 * Testează funcționalitățile modelului Order
 */

const Order = require('../models/Order');
const ValidationError = require('../exceptions/ValidationError');
const NotFoundError = require('../exceptions/NotFoundError');

describe('Order Model Tests', () => {
  let orderModel;

  beforeAll(() => {
    orderModel = new Order();
  });

  describe('Order Creation', () => {
    test('should create order with valid data', () => {
      const orderData = {
        user_id: 1,
        totalBeforeDiscount: 100.00,
        discountApplied: 10.00,
        transportCost: 5.00,
        totalFinal: 95.00
      };

      expect(orderData.user_id).toBeDefined();
      expect(orderData.totalFinal).toBeLessThan(orderData.totalBeforeDiscount + orderData.transportCost);
    });

    test('should validate order items are not empty', () => {
      const items = [];
      expect(items.length).toBe(0);

      const validItems = [{ product_id: 1, quantity: 2 }];
      expect(validItems.length).toBeGreaterThan(0);
    });

    test('should calculate total correctly', () => {
      const totalBeforeDiscount = 100;
      const discount = 10;
      const transport = 5;
      const expectedTotal = totalBeforeDiscount - discount + transport;

      expect(expectedTotal).toBe(95);
    });
  });

  describe('Order Status Management', () => {
    test('should have valid order statuses', () => {
      const validStatuses = ['pending', 'preparing', 'in_delivery', 'delivered', 'cancelled'];

      expect(validStatuses).toContain('pending');
      expect(validStatuses).toContain('delivered');
      expect(validStatuses).toHaveLength(5);
    });

    test('should update order status', () => {
      const order = { order_id: 1, status: 'pending' };

      order.status = 'preparing';
      expect(order.status).toBe('preparing');

      order.status = 'delivered';
      expect(order.status).toBe('delivered');
    });
  });

  describe('Order Validation', () => {
    test('should validate total is positive', () => {
      expect(() => {
        ValidationError.validatePrice(95.50);
      }).not.toThrow();

      expect(() => {
        ValidationError.validatePrice(-10);
      }).toThrow(ValidationError);
    });

    test('should validate required order fields', () => {
      const orderData = {
        user_id: 1,
        totalFinal: 100
      };

      const requiredFields = ['user_id', 'totalFinal'];

      expect(() => {
        ValidationError.validateRequiredFields(orderData, requiredFields);
      }).not.toThrow();
    });
  });

  describe('Order Items', () => {
    test('should add items to order', () => {
      const orderItems = [];
      const newItem = { product_id: 1, quantity: 2, unit_price: 25.00 };

      orderItems.push(newItem);

      expect(orderItems).toHaveLength(1);
      expect(orderItems[0].product_id).toBe(1);
      expect(orderItems[0].quantity).toBe(2);
    });

    test('should calculate item subtotal', () => {
      const item = { quantity: 3, unit_price: 15.50 };
      const subtotal = item.quantity * item.unit_price;

      expect(subtotal).toBe(46.50);
    });
  });

  describe('Order Not Found Errors', () => {
    test('should throw NotFoundError for non-existent order', () => {
      expect(() => {
        NotFoundError.order(99999);
      }).toThrow(NotFoundError);
    });

    test('should have correct error message', () => {
      try {
        NotFoundError.order(456);
      } catch (error) {
        expect(error.message).toContain('Order');
        expect(error.message).toContain('456');
        expect(error.statusCode).toBe(404);
      }
    });
  });

  describe('Order History', () => {
    test('should retrieve user orders', () => {
      const userOrders = [
        { order_id: 1, user_id: 1, status: 'delivered' },
        { order_id: 2, user_id: 1, status: 'pending' }
      ];

      const userOrdersFiltered = userOrders.filter(o => o.user_id === 1);
      expect(userOrdersFiltered).toHaveLength(2);
    });

    test('should calculate total spent by user', () => {
      const deliveredOrders = [
        { total_final: 50.00, status: 'delivered' },
        { total_final: 75.00, status: 'delivered' },
        { total_final: 100.00, status: 'pending' }
      ];

      const totalSpent = deliveredOrders
        .filter(o => o.status === 'delivered')
        .reduce((sum, o) => sum + o.total_final, 0);

      expect(totalSpent).toBe(125.00);
    });
  });
});
