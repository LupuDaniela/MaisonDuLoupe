const db = require('../db');
const { validationResult } = require('express-validator');


exports.getAllCategories = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM categories ORDER BY category_name'
    );

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};


exports.getCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'SELECT * FROM categories WHERE category_id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Category not found' 
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};


exports.createCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { categoryName } = req.body;

    const result = await db.query(
      'INSERT INTO categories (category_name) VALUES ($1) RETURNING *',
      [categoryName]
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};


exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { categoryName } = req.body;

    const result = await db.query(
      'UPDATE categories SET category_name = $1 WHERE category_id = $2 RETURNING *',
      [categoryName, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Category not found' 
      });
    }

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};


exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query('DELETE FROM categories WHERE category_id = $1', [id]);

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};


exports.getCategoryItems = async (req, res) => {
  try {
    const { id } = req.params;

    const productsQuery = db.query(`
      SELECT 
        p.product_id, p.product_name, p.description, p.price, 
        p.stock_quantity, p.is_available, p.image_url,
        COALESCE(
          json_agg(
            json_build_object('allergen_id', a.allergen_id, 'name', a.name)
          ) FILTER (WHERE a.allergen_id IS NOT NULL), 
          '[]'
        ) as allergens
      FROM products p
      LEFT JOIN product_allergens pa ON p.product_id = pa.product_id
      LEFT JOIN allergens a ON pa.allergen_id = a.allergen_id
      WHERE p.category_id = $1
      GROUP BY p.product_id
      ORDER BY p.product_name
    `, [id]);

    const menusQuery = db.query(
      'SELECT * FROM menus WHERE category_id = $1 ORDER BY menu_name',
      [id]
    );

    const [productsResult, menusResult] = await Promise.all([productsQuery, menusQuery]);

    res.json({
      success: true,
      data: {
        products: productsResult.rows,
        menus: menusResult.rows
      }
    });
  } catch (error) {
    console.error('Get category items error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};