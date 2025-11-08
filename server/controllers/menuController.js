const db = require('../db');
const { validationResult } = require('express-validator');


exports.getAllMenus = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        m.menu_id, m.menu_name, m.image_url, m.final_price, m.is_available,
        c.category_id, c.category_name,
        COALESCE(
          json_agg(
            json_build_object(
              'product_id', p.product_id,
              'product_name', p.product_name,
              'quantity_in_menu', mp.quantity_in_menu
            )
          ) FILTER (WHERE p.product_id IS NOT NULL),
          '[]'
        ) as products
      FROM menus m
      LEFT JOIN categories c ON m.category_id = c.category_id
      LEFT JOIN menu_products mp ON m.menu_id = mp.menu_id
      LEFT JOIN products p ON mp.product_id = p.product_id
      GROUP BY m.menu_id, c.category_id, c.category_name
      ORDER BY m.menu_name
    `);

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    console.error('Get menus error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};


exports.getMenu = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(`
      SELECT 
        m.menu_id, m.menu_name, m.image_url, m.final_price, m.is_available,
        c.category_id, c.category_name,
        COALESCE(
          json_agg(
            json_build_object(
              'product_id', p.product_id,
              'product_name', p.product_name,
              'quantity_in_menu', mp.quantity_in_menu,
              'price', p.price
            )
          ) FILTER (WHERE p.product_id IS NOT NULL),
          '[]'
        ) as products
      FROM menus m
      LEFT JOIN categories c ON m.category_id = c.category_id
      LEFT JOIN menu_products mp ON m.menu_id = mp.menu_id
      LEFT JOIN products p ON mp.product_id = p.product_id
      WHERE m.menu_id = $1
      GROUP BY m.menu_id, c.category_id, c.category_name
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Menu not found' 
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Get menu error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};


exports.createMenu = async (req, res) => {
  const client = await db.pool.connect();
  
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { menuName, categoryId, imageUrl, finalPrice, products } = req.body;

    await client.query('BEGIN');

    const menuResult = await client.query(
      `INSERT INTO menus (menu_name, category_id, image_url, final_price)
       VALUES ($1, $2, $3, $4)
       RETURNING menu_id`,
      [menuName, categoryId, imageUrl, finalPrice]
    );

    const menuId = menuResult.rows[0].menu_id;

    if (products && products.length > 0) {
      for (const item of products) {
        await client.query(
          'INSERT INTO menu_products (menu_id, product_id, quantity_in_menu) VALUES ($1, $2, $3)',
          [menuId, item.productId, item.quantity]
        );
      }
    }

    await client.query('COMMIT');

    const result = await db.query(`
      SELECT 
        m.menu_id, m.menu_name, m.image_url, m.final_price, m.is_available,
        c.category_id, c.category_name,
        COALESCE(
          json_agg(
            json_build_object(
              'product_id', p.product_id,
              'product_name', p.product_name,
              'quantity_in_menu', mp.quantity_in_menu
            )
          ) FILTER (WHERE p.product_id IS NOT NULL),
          '[]'
        ) as products
      FROM menus m
      LEFT JOIN categories c ON m.category_id = c.category_id
      LEFT JOIN menu_products mp ON m.menu_id = mp.menu_id
      LEFT JOIN products p ON mp.product_id = p.product_id
      WHERE m.menu_id = $1
      GROUP BY m.menu_id, c.category_id, c.category_name
    `, [menuId]);

    res.status(201).json({
      success: true,
      message: 'Menu created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create menu error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  } finally {
    client.release();
  }
};


exports.updateMenu = async (req, res) => {
  const client = await db.pool.connect();
  
  try {
    const { id } = req.params;
    const { menuName, categoryId, imageUrl, finalPrice, isAvailable, products } = req.body;

    await client.query('BEGIN');

    await client.query(
      `UPDATE menus 
       SET menu_name = $1, category_id = $2, image_url = $3, final_price = $4, is_available = $5
       WHERE menu_id = $6`,
      [menuName, categoryId, imageUrl, finalPrice, isAvailable, id]
    );

    if (products !== undefined) {
      await client.query('DELETE FROM menu_products WHERE menu_id = $1', [id]);
      
      if (products.length > 0) {
        for (const item of products) {
          await client.query(
            'INSERT INTO menu_products (menu_id, product_id, quantity_in_menu) VALUES ($1, $2, $3)',
            [id, item.productId, item.quantity]
          );
        }
      }
    }

    await client.query('COMMIT');

    const result = await db.query(`
      SELECT 
        m.menu_id, m.menu_name, m.image_url, m.final_price, m.is_available,
        c.category_id, c.category_name,
        COALESCE(
          json_agg(
            json_build_object(
              'product_id', p.product_id,
              'product_name', p.product_name,
              'quantity_in_menu', mp.quantity_in_menu
            )
          ) FILTER (WHERE p.product_id IS NOT NULL),
          '[]'
        ) as products
      FROM menus m
      LEFT JOIN categories c ON m.category_id = c.category_id
      LEFT JOIN menu_products mp ON m.menu_id = mp.menu_id
      LEFT JOIN products p ON mp.product_id = p.product_id
      WHERE m.menu_id = $1
      GROUP BY m.menu_id, c.category_id, c.category_name
    `, [id]);

    res.json({
      success: true,
      message: 'Menu updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update menu error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  } finally {
    client.release();
  }
};


exports.deleteMenu = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query('DELETE FROM menus WHERE menu_id = $1', [id]);

    res.json({
      success: true,
      message: 'Menu deleted successfully'
    });
  } catch (error) {
    console.error('Delete menu error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};