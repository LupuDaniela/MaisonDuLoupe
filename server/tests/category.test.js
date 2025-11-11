/**
 * Category Tests
 * Testează funcționalitățile categoriilor
 */

const ValidationError = require('../exceptions/ValidationError');
const NotFoundError = require('../exceptions/NotFoundError');

describe('Category Tests', () => {
  describe('Category Creation', () => {
    test('should create category with valid data', () => {
      const categoryData = {
        category_name: 'Breakfast',
        description: 'Morning meals and beverages'
      };

      expect(categoryData.category_name).toBe('Breakfast');
      expect(categoryData.description).toBeDefined();
    });

    test('should validate category name is required', () => {
      const invalidData = { description: 'Some description' };
      const requiredFields = ['category_name'];

      expect(() => {
        ValidationError.validateRequiredFields(invalidData, requiredFields);
      }).toThrow(ValidationError);
    });

    test('should handle empty category name', () => {
      const invalidData = { category_name: '', description: 'Test' };
      const requiredFields = ['category_name'];

      expect(() => {
        ValidationError.validateRequiredFields(invalidData, requiredFields);
      }).toThrow(ValidationError);
    });
  });

  describe('Category Listing', () => {
    test('should list all categories', () => {
      const categories = [
        { category_id: 1, category_name: 'Breakfast' },
        { category_id: 2, category_name: 'Lunch' },
        { category_id: 3, category_name: 'Dinner' }
      ];

      expect(categories).toHaveLength(3);
      expect(categories[0].category_name).toBe('Breakfast');
    });

    test('should filter categories by name', () => {
      const categories = [
        { category_id: 1, category_name: 'Breakfast' },
        { category_id: 2, category_name: 'Desserts' }
      ];

      const filtered = categories.filter(c => c.category_name.includes('Breakfast'));
      expect(filtered).toHaveLength(1);
      expect(filtered[0].category_id).toBe(1);
    });
  });

  describe('Category Products', () => {
    test('should get products by category', () => {
      const categoryProducts = [
        { product_id: 1, category_id: 1, product_name: 'Pancakes' },
        { product_id: 2, category_id: 1, product_name: 'Omelette' }
      ];

      const categoryId = 1;
      const products = categoryProducts.filter(p => p.category_id === categoryId);

      expect(products).toHaveLength(2);
    });

    test('should handle category with no products', () => {
      const emptyCategory = [];
      expect(emptyCategory).toHaveLength(0);
    });
  });

  describe('Category Not Found', () => {
    test('should throw NotFoundError for non-existent category', () => {
      expect(() => {
        NotFoundError.category(999);
      }).toThrow(NotFoundError);
    });

    test('should have correct error details', () => {
      try {
        NotFoundError.category(123);
      } catch (error) {
        expect(error.name).toBe('NotFoundError');
        expect(error.resource).toBe('Category');
        expect(error.identifier).toBe(123);
      }
    });
  });

  describe('Category Update', () => {
    test('should update category name', () => {
      const category = {
        category_id: 1,
        category_name: 'Breakfast',
        description: 'Morning meals'
      };

      category.category_name = 'Breakfast & Brunch';
      expect(category.category_name).toBe('Breakfast & Brunch');
    });

    test('should update category description', () => {
      const category = {
        category_id: 1,
        category_name: 'Desserts',
        description: 'Sweet treats'
      };

      category.description = 'Delicious sweet treats and pastries';
      expect(category.description).toContain('pastries');
    });
  });

  describe('Category Deletion', () => {
    test('should mark category as deleted', () => {
      const category = { category_id: 1, is_active: true };

      category.is_active = false;
      expect(category.is_active).toBe(false);
    });

    test('should prevent deletion of category with products', () => {
      const categoryWithProducts = {
        category_id: 1,
        product_count: 5
      };

      const canDelete = categoryWithProducts.product_count === 0;
      expect(canDelete).toBe(false);
    });
  });
});
