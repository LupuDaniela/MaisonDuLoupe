const db = require('../db');
const { validationResult } = require('express-validator');
const Product = require('../models/Product');
const { ValidationError, NotFoundError } = require('../exceptions');


exports.getAllProducts = async (req, res) => {
  try {
    const productModel = new Product();
    const products = await productModel.findAllWithDetails();

    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


exports.getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    const productModel = new Product();
    const products = await productModel.findByCategory(categoryId);

    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Get products by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


exports.getProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const productModel = new Product();
    const product = await productModel.findById(id);

    // Folosim excepția custom NotFoundError
    if (!product) {
      throw NotFoundError.product(id);
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    // Handling pentru NotFoundError
    if (error instanceof NotFoundError) {
      return res.status(error.statusCode).json(error.toJSON());
    }

    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


exports.createProduct = async (req, res) => {
  const client = await db.pool.connect();
  
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { productName, description, price, stockQuantity, portionQuantity, categoryId, imageUrl, allergens } = req.body;

    await client.query('BEGIN');

    const productResult = await client.query(
      `INSERT INTO products (product_name, description, price, stock_quantity, portion_quantity, category_id, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING product_id`,
      [productName, description, price, stockQuantity, portionQuantity, categoryId, imageUrl]
    );

    const productId = productResult.rows[0].product_id;

    if (allergens && allergens.length > 0) {
      for (const allergenId of allergens) {
        await client.query(
          'INSERT INTO product_allergens (product_id, allergen_id) VALUES ($1, $2)',
          [productId, allergenId]
        );
      }
    }

    await client.query('COMMIT');

    const result = await db.query(`
      SELECT 
        p.product_id, p.product_name, p.description, p.price, 
        p.stock_quantity, p.portion_quantity, p.image_url, p.is_available,
        c.category_id, c.category_name,
        COALESCE(
          json_agg(
            json_build_object('allergen_id', a.allergen_id, 'name', a.name)
          ) FILTER (WHERE a.allergen_id IS NOT NULL), 
          '[]'
        ) as allergens
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN product_allergens pa ON p.product_id = pa.product_id
      LEFT JOIN allergens a ON pa.allergen_id = a.allergen_id
      WHERE p.product_id = $1
      GROUP BY p.product_id, c.category_id, c.category_name
    `, [productId]);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create product error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  } finally {
    client.release();
  }
};


exports.updateProduct = async (req, res) => {
  const client = await db.pool.connect();
  
  try {
    const { id } = req.params;
    const { productName, description, price, stockQuantity, portionQuantity, categoryId, imageUrl, isAvailable, allergens } = req.body;

    await client.query('BEGIN');

    await client.query(
      `UPDATE products 
       SET product_name = $1, description = $2, price = $3, stock_quantity = $4, 
           portion_quantity = $5, category_id = $6, image_url = $7, is_available = $8
       WHERE product_id = $9`,
      [productName, description, price, stockQuantity, portionQuantity, categoryId, imageUrl, isAvailable, id]
    );

    if (allergens !== undefined) {
      await client.query('DELETE FROM product_allergens WHERE product_id = $1', [id]);
      
      if (allergens.length > 0) {
        for (const allergenId of allergens) {
          await client.query(
            'INSERT INTO product_allergens (product_id, allergen_id) VALUES ($1, $2)',
            [id, allergenId]
          );
        }
      }
    }

    await client.query('COMMIT');

    const result = await db.query(`
      SELECT 
        p.product_id, p.product_name, p.description, p.price, 
        p.stock_quantity, p.portion_quantity, p.image_url, p.is_available,
        c.category_id, c.category_name,
        COALESCE(
          json_agg(
            json_build_object('allergen_id', a.allergen_id, 'name', a.name)
          ) FILTER (WHERE a.allergen_id IS NOT NULL), 
          '[]'
        ) as allergens
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN product_allergens pa ON p.product_id = pa.product_id
      LEFT JOIN allergens a ON pa.allergen_id = a.allergen_id
      WHERE p.product_id = $1
      GROUP BY p.product_id, c.category_id, c.category_name
    `, [id]);

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update product error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  } finally {
    client.release();
  }
};


exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const productModel = new Product();

    // Verificăm dacă produsul există
    const exists = await productModel.exists(id);
    if (!exists) {
      throw NotFoundError.product(id);
    }

    await productModel.delete(id);

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return res.status(error.statusCode).json(error.toJSON());
    }

    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


exports.searchProducts = async (req, res) => {
  try {
    const { keyword } = req.params;

    const productModel = new Product();
    const products = await productModel.search(keyword);

    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Search products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


exports.updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { stockQuantity } = req.body;

    await db.query(
      'UPDATE products SET stock_quantity = $1 WHERE product_id = $2',
      [stockQuantity, id]
    );

    const result = await db.query(
      'SELECT * FROM products WHERE product_id = $1',
      [id]
    );

    res.json({
      success: true,
      message: 'Stock updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Update stock error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};