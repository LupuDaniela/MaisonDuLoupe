const db = require('../db');
const { validationResult } = require('express-validator');


exports.getAllAllergens = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM allergens ORDER BY name'
    );

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    console.error('Get allergens error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};

exports.getAllergen = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'SELECT * FROM allergens WHERE allergen_id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Allergen not found' 
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Get allergen error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};


exports.createAllergen = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { name } = req.body;

    const result = await db.query(
      'INSERT INTO allergens (name) VALUES ($1) RETURNING *',
      [name]
    );

    res.status(201).json({
      success: true,
      message: 'Allergen created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Create allergen error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};


exports.updateAllergen = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const result = await db.query(
      'UPDATE allergens SET name = $1 WHERE allergen_id = $2 RETURNING *',
      [name, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Allergen not found' 
      });
    }

    res.json({
      success: true,
      message: 'Allergen updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Update allergen error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};


exports.deleteAllergen = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query('DELETE FROM allergens WHERE allergen_id = $1', [id]);

    res.json({
      success: true,
      message: 'Allergen deleted successfully'
    });
  } catch (error) {
    console.error('Delete allergen error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};


exports.searchProductsByAllergen = async (req, res) => {
  try {
    const { keyword } = req.params;
    const { exclude } = req.query; 

    let query;
    
    if (exclude === 'true') {
      query = `
        SELECT DISTINCT p.product_id, p.product_name, p.price, p.image_url
        FROM products p
        WHERE p.product_id NOT IN (
          SELECT pa.product_id 
          FROM product_allergens pa
          INNER JOIN allergens a ON pa.allergen_id = a.allergen_id
          WHERE LOWER(a.name) LIKE LOWER($1)
        )
        ORDER BY p.product_name
      `;
    } else {
      query = `
        SELECT DISTINCT p.product_id, p.product_name, p.price, p.image_url
        FROM products p
        INNER JOIN product_allergens pa ON p.product_id = pa.product_id
        INNER JOIN allergens a ON pa.allergen_id = a.allergen_id
        WHERE LOWER(a.name) LIKE LOWER($1)
        ORDER BY p.product_name
      `;
    }
    
    const result = await db.query(query, [`%${keyword}%`]);

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    console.error('Search products by allergen error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};