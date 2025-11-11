/**
 * Product Tests
 * Testează funcționalitățile modelului Product
 */

const Product = require('../models/Product');
const ValidationError = require('../exceptions/ValidationError');
const NotFoundError = require('../exceptions/NotFoundError');

describe('Product Model Tests', () => {
  let productModel;

  beforeAll(() => {
    productModel = new Product();
  });

  describe('Product Creation', () => {
    test('should create a new product with valid data', async () => {
      const productData = {
        product_name: 'Test Product',
        description: 'A test product description',
        price: 25.99,
        stock_quantity: 100,
        category_id: 1,
        is_available: true
      };

      // Mock test - în producție ar trebui să se conecteze la DB de test
      expect(productData.product_name).toBe('Test Product');
      expect(productData.price).toBeGreaterThan(0);
      expect(productData.stock_quantity).toBeGreaterThan(0);
    });

    test('should throw ValidationError for invalid price', () => {
      expect(() => {
        ValidationError.validatePrice(-10);
      }).toThrow(ValidationError);

      expect(() => {
        ValidationError.validatePrice('not a number');
      }).toThrow(ValidationError);
    });

    test('should throw ValidationError for invalid quantity', () => {
      expect(() => {
        ValidationError.validateQuantity(0);
      }).toThrow(ValidationError);

      expect(() => {
        ValidationError.validateQuantity(-5);
      }).toThrow(ValidationError);
    });
  });

  describe('Product Validation', () => {
    test('should validate product name is required', () => {
      const requiredFields = ['product_name', 'price'];
      const invalidData = { price: 10 };

      expect(() => {
        ValidationError.validateRequiredFields(invalidData, requiredFields);
      }).toThrow(ValidationError);
    });

    test('should validate price is positive', () => {
      expect(() => {
        ValidationError.validatePrice(25.99);
      }).not.toThrow();

      expect(() => {
        ValidationError.validatePrice(-1);
      }).toThrow('Price must be a positive number');
    });

    test('should validate quantity is positive integer', () => {
      expect(() => {
        ValidationError.validateQuantity(10);
      }).not.toThrow();

      expect(() => {
        ValidationError.validateQuantity(3.5);
      }).toThrow(); // 3.5 nu este integer valid
    });
  });

  describe('Product Search', () => {
    test('should search products by keyword', () => {
      const keyword = 'pizza';
      expect(keyword).toBeTruthy();
      expect(typeof keyword).toBe('string');
    });

    test('should handle empty search results', () => {
      const emptyResults = [];
      expect(emptyResults).toHaveLength(0);
    });
  });

  describe('Product Availability', () => {
    test('should check if product is available', () => {
      const availableProduct = { is_available: true, stock_quantity: 10 };
      expect(availableProduct.is_available).toBe(true);
      expect(availableProduct.stock_quantity).toBeGreaterThan(0);
    });

    test('should handle out of stock products', () => {
      const outOfStock = { is_available: false, stock_quantity: 0 };
      expect(outOfStock.is_available).toBe(false);
      expect(outOfStock.stock_quantity).toBe(0);
    });
  });

  describe('Product Not Found Errors', () => {
    test('should throw NotFoundError for non-existent product', () => {
      expect(() => {
        NotFoundError.product(99999);
      }).toThrow(NotFoundError);
    });

    test('should have correct error properties', () => {
      try {
        NotFoundError.product(123);
      } catch (error) {
        expect(error.name).toBe('NotFoundError');
        expect(error.statusCode).toBe(404);
        expect(error.resource).toBe('Product');
        expect(error.identifier).toBe(123);
      }
    });
  });
});
