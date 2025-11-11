const BaseModel = require('./BaseModel');
const db = require('../db');

/**
 * Order Model
 * Extinde BaseModel (MOȘTENIRE)
 * Gestionează operațiile legate de comenzi
 */

class Order extends BaseModel {
  constructor() {
    super('orders', 'order_id');
  }

  /**
   * Găsește toate comenzile unui utilizator
   * @param {number} userId - ID-ul utilizatorului
   * @returns {Promise<Array>}
   */
  async findByUser(userId) {
    try {
      const result = await db.query(`
        SELECT
          o.*,
          json_agg(
            json_build_object(
              'product_id', oi.product_id,
              'menu_id', oi.menu_id,
              'quantity', oi.quantity,
              'unit_price', oi.unit_price,
              'product_name', p.product_name,
              'image_url', p.image_url
            )
          ) as items
        FROM orders o
        LEFT JOIN order_items oi ON o.order_id = oi.order_id
        LEFT JOIN products p ON oi.product_id = p.product_id
        WHERE o.user_id = $1
        GROUP BY o.order_id
        ORDER BY o.created_at DESC
      `, [userId]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error finding orders by user: ${error.message}`);
    }
  }

  /**
   * Găsește comenzi după status
   * @param {string} status - Status-ul comenzii (pending, preparing, delivered, etc.)
   * @returns {Promise<Array>}
   */
  async findByStatus(status) {
    try {
      const result = await db.query(`
        SELECT
          o.*,
          u.first_name, u.last_name, u.email, u.phone_number,
          json_agg(
            json_build_object(
              'product_id', oi.product_id,
              'quantity', oi.quantity,
              'unit_price', oi.unit_price,
              'product_name', p.product_name
            )
          ) as items
        FROM orders o
        LEFT JOIN users u ON o.user_id = u.user_id
        LEFT JOIN order_items oi ON o.order_id = oi.order_id
        LEFT JOIN products p ON oi.product_id = p.product_id
        WHERE o.status = $1
        GROUP BY o.order_id, u.user_id
        ORDER BY o.created_at DESC
      `, [status]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error finding orders by status: ${error.message}`);
    }
  }

  /**
   * Creează o comandă nouă cu produse (tranzacție)
   * @param {number} userId - ID-ul utilizatorului
   * @param {Object} orderData - Datele comenzii
   * @param {Array} items - Lista de produse
   * @returns {Promise<Object>}
   */
  async createWithItems(userId, orderData, items) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      // Creează comanda
      const { totalBeforeDiscount, discountApplied, transportCost, totalFinal } = orderData;

      const orderResult = await client.query(`
        INSERT INTO orders (user_id, total_before_discount, discount_applied, transport_cost, total_final, estimated_delivery_time)
        VALUES ($1, $2, $3, $4, $5, NOW() + INTERVAL '40 minutes')
        RETURNING order_id, order_code, created_at
      `, [userId, totalBeforeDiscount, discountApplied, transportCost, totalFinal]);

      const order = orderResult.rows[0];

      // Adaugă produsele în comandă
      for (const item of items) {
        await client.query(`
          INSERT INTO order_items (order_id, product_id, menu_id, quantity, unit_price)
          VALUES ($1, $2, $3, $4, $5)
        `, [order.order_id, item.product_id, item.menu_id, item.quantity, item.unit_price]);
      }

      await client.query('COMMIT');
      return order;
    } catch (error) {
      await client.query('ROLLBACK');
      throw new Error(`Error creating order with items: ${error.message}`);
    } finally {
      client.release();
    }
  }

  /**
   * Actualizează status-ul unei comenzi
   * @param {number} orderId - ID-ul comenzii
   * @param {string} status - Noul status
   * @returns {Promise<Object>}
   */
  async updateStatus(orderId, status) {
    try {
      const result = await db.query(`
        UPDATE orders
        SET status = $1, updated_at = NOW()
        WHERE order_id = $2
        RETURNING *
      `, [status, orderId]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error updating order status: ${error.message}`);
    }
  }

  /**
   * Calculează totalul comenzilor unui utilizator
   * @param {number} userId - ID-ul utilizatorului
   * @returns {Promise<number>}
   */
  async getTotalSpent(userId) {
    try {
      const result = await db.query(`
        SELECT COALESCE(SUM(total_final), 0) as total
        FROM orders
        WHERE user_id = $1 AND status = 'delivered'
      `, [userId]);
      return parseFloat(result.rows[0].total);
    } catch (error) {
      throw new Error(`Error calculating total spent: ${error.message}`);
    }
  }

  /**
   * Găsește comenzile recente (ultimele N zile)
   * @param {number} days - Numărul de zile
   * @returns {Promise<Array>}
   */
  async findRecent(days = 7) {
    try {
      const result = await db.query(`
        SELECT
          o.*,
          u.first_name, u.last_name, u.email
        FROM orders o
        LEFT JOIN users u ON o.user_id = u.user_id
        WHERE o.created_at >= NOW() - INTERVAL '${days} days'
        ORDER BY o.created_at DESC
      `);
      return result.rows;
    } catch (error) {
      throw new Error(`Error finding recent orders: ${error.message}`);
    }
  }
}

module.exports = Order;
