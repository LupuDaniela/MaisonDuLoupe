const BaseModel = require('./BaseModel');
const db = require('../db');

/**
 * Product Model
 * Extinde BaseModel (MOȘTENIRE)
 * Gestionează operațiile legate de produse
 */

class Product extends BaseModel {
  constructor() {
    super('products', 'product_id');
  }

  /**
   * Găsește toate produsele cu detalii complete (categorii și alergeni)
   * @returns {Promise<Array>}
   */
  async findAllWithDetails() {
    try {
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
        GROUP BY p.product_id, c.category_id, c.category_name
        ORDER BY p.product_name
      `);
      return result.rows;
    } catch (error) {
      throw new Error(`Error finding products with details: ${error.message}`);
    }
  }

  /**
   * Găsește produse după categorie
   * @param {number} categoryId - ID-ul categoriei
   * @returns {Promise<Array>}
   */
  async findByCategory(categoryId) {
    try {
      const result = await db.query(`
        SELECT
          p.product_id, p.product_name, p.description, p.price,
          p.stock_quantity, p.portion_quantity, p.image_url, p.is_available,
          c.category_id, c.category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.category_id
        WHERE p.category_id = $1
        ORDER BY p.product_name
      `, [categoryId]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error finding products by category: ${error.message}`);
    }
  }

  /**
   * Caută produse după cuvânt cheie
   * @param {string} keyword - Cuvântul cheie de căutat
   * @returns {Promise<Array>}
   */
  async search(keyword) {
    try {
      const result = await db.query(`
        SELECT
          p.product_id, p.product_name, p.description, p.price,
          p.image_url, p.is_available,
          c.category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.category_id
        WHERE
          p.product_name ILIKE $1 OR
          p.description ILIKE $1 OR
          c.category_name ILIKE $1
        ORDER BY p.product_name
      `, [`%${keyword}%`]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error searching products: ${error.message}`);
    }
  }

  /**
   * Actualizează stocul unui produs
   * @param {number} productId - ID-ul produsului
   * @param {number} quantity - Cantitatea de adăugat/scăzut
   * @returns {Promise<Object>}
   */
  async updateStock(productId, quantity) {
    try {
      const result = await db.query(`
        UPDATE products
        SET stock_quantity = stock_quantity + $1
        WHERE product_id = $2
        RETURNING *
      `, [quantity, productId]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error updating product stock: ${error.message}`);
    }
  }

  /**
   * Verifică disponibilitatea unui produs
   * @param {number} productId - ID-ul produsului
   * @returns {Promise<boolean>}
   */
  async isAvailable(productId) {
    try {
      const result = await db.query(
        'SELECT is_available FROM products WHERE product_id = $1',
        [productId]
      );
      return result.rows[0]?.is_available || false;
    } catch (error) {
      throw new Error(`Error checking product availability: ${error.message}`);
    }
  }
}

module.exports = Product;
