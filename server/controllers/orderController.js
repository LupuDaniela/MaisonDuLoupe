const db = require('../db');

exports.createOrder = async (req, res) => {
  const client = await db.pool.connect();
  try {
    const { items, totalBeforeDiscount, discountApplied, transportCost, totalFinal } = req.body;
    
    await client.query('BEGIN');
    
    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_before_discount, discount_applied, transport_cost, total_final, estimated_delivery_time)
       VALUES ($1, $2, $3, $4, $5, NOW() + INTERVAL '40 minutes')
       RETURNING order_id, order_code`,
      [req.user.user_id, totalBeforeDiscount, discountApplied, transportCost, totalFinal]
    );
    
    const orderId = orderResult.rows[0].order_id;
    
    for (const item of items) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, menu_id, quantity, unit_price) VALUES ($1, $2, $3, $4, $5)',
        [orderId, item.product_id, item.menu_id, item.quantity, item.unit_price]
      );
    }
    
    await client.query('COMMIT');
    
    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: { orderId, orderCode: orderResult.rows[0].order_code }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  } finally {
    client.release();
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT o.*,
       json_agg(
         json_build_object(
           'product_id', oi.product_id,
           'menu_id', oi.menu_id,
           'quantity', oi.quantity,
           'unit_price', oi.unit_price,
           'product_name', p.product_name,
           'menu_name', m.menu_name
         )
       ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.order_id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.product_id
       LEFT JOIN menus m ON oi.menu_id = m.menu_id
       WHERE o.user_id = $1
       GROUP BY o.order_id
       ORDER BY o.created_at DESC`,
      [req.user.user_id]
    );
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (error) {
    console.error('Get my orders error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    console.log('📦 getAllOrders called by user:', req.user?.email, 'role:', req.user?.role);
    const result = await db.query(
      `SELECT o.*,
       (u.first_name || ' ' || u.last_name) as user_name,
       u.email as user_email,
       u.phone_number as user_phone,
       u.delivery_address,
       json_agg(
         json_build_object(
           'product_id', oi.product_id,
           'menu_id', oi.menu_id,
           'quantity', oi.quantity,
           'unit_price', oi.unit_price,
           'product_name', p.product_name,
           'menu_name', m.menu_name
         )
       ) as items
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.user_id
       LEFT JOIN order_items oi ON o.order_id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.product_id
       LEFT JOIN menus m ON oi.menu_id = m.menu_id
       GROUP BY o.order_id, u.first_name, u.last_name, u.email, u.phone_number, u.delivery_address
       ORDER BY o.created_at DESC`
    );
    console.log('✅ Found', result.rows.length, 'orders');
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (error) {
    console.error('❌ Get all orders error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.getOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM orders WHERE order_id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    console.log('📝 Update order status called');
    console.log('  - Order ID:', id);
    console.log('  - New Status:', status);
    console.log('  - Request Body:', req.body);
    console.log('  - User:', req.user?.email, 'Role:', req.user?.role);

    const statusMap = {
      'pending': 'registered',
      'confirmed': 'preparing',
      'in_delivery': 'shipped',
      'delivered': 'delivered',
      'cancelled': 'cancelled'
    };

    const dbStatus = statusMap[status];
    if (!dbStatus) {
      console.log('❌ Invalid status:', status);
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${Object.keys(statusMap).join(', ')}`
      });
    }

    console.log('  - Mapped DB Status:', dbStatus);

    console.log('✓ Status validation passed');
    console.log('🔄 Executing database query...');

    const result = await db.query(
      'UPDATE orders SET status = $1 WHERE order_id = $2 RETURNING *',
      [dbStatus, id]
    );

    console.log('✓ Query executed. Rows affected:', result.rows.length);

    if (result.rows.length === 0) {
      console.log('❌ Order not found with ID:', id);
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    console.log('✅ Order status updated successfully to:', dbStatus);
    res.json({
      success: true,
      message: 'Order status updated',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('❌ Update order status error:');
    console.error('  - Error message:', error.message);
    console.error('  - Error stack:', error.stack);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE orders SET status = $1 WHERE order_id = $2 AND user_id = $3', ['cancelled', id, req.user.user_id]);
    res.json({ success: true, message: 'Order cancelled' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};