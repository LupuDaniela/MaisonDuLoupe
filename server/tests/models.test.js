/**
 * Models Tests
 * Testează funcționalitățile modelelor (BaseModel, Product, User, Order)
 * și excepțiile custom (ValidationError, NotFoundError)
 */

const BaseModel = require('../models/BaseModel');
const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');
const IRepository = require('../interfaces/IRepository');
const ValidationError = require('../exceptions/ValidationError');
const NotFoundError = require('../exceptions/NotFoundError');

describe('Models and Inheritance Tests', () => {

  describe('BaseModel Inheritance', () => {
    test('should extend IRepository interface', () => {
      const baseModel = new BaseModel('test_table');

      // Verifică că BaseModel este instanță a IRepository
      expect(baseModel).toBeInstanceOf(IRepository);
      expect(baseModel).toBeInstanceOf(BaseModel);
    });

    test('should have all IRepository methods', () => {
      const baseModel = new BaseModel('test_table');

      expect(typeof baseModel.findAll).toBe('function');
      expect(typeof baseModel.findById).toBe('function');
      expect(typeof baseModel.create).toBe('function');
      expect(typeof baseModel.update).toBe('function');
      expect(typeof baseModel.delete).toBe('function');
    });

    test('should initialize with table name and primary key', () => {
      const baseModel = new BaseModel('products', 'product_id');

      expect(baseModel.tableName).toBe('products');
      expect(baseModel.primaryKey).toBe('product_id');
    });
  });

  describe('Product Model Inheritance', () => {
    test('should extend BaseModel', () => {
      const productModel = new Product();

      expect(productModel).toBeInstanceOf(Product);
      expect(productModel).toBeInstanceOf(BaseModel);
      expect(productModel).toBeInstanceOf(IRepository);
    });

    test('should have Product-specific methods', () => {
      const productModel = new Product();

      expect(typeof productModel.findAllWithDetails).toBe('function');
      expect(typeof productModel.findByCategory).toBe('function');
      expect(typeof productModel.search).toBe('function');
      expect(typeof productModel.updateStock).toBe('function');
      expect(typeof productModel.isAvailable).toBe('function');
    });

    test('should inherit BaseModel methods', () => {
      const productModel = new Product();

      expect(typeof productModel.findAll).toBe('function');
      expect(typeof productModel.findById).toBe('function');
      expect(typeof productModel.count).toBe('function');
      expect(typeof productModel.exists).toBe('function');
    });
  });

  describe('User Model Inheritance', () => {
    test('should extend BaseModel', () => {
      const userModel = new User();

      expect(userModel).toBeInstanceOf(User);
      expect(userModel).toBeInstanceOf(BaseModel);
      expect(userModel).toBeInstanceOf(IRepository);
    });

    test('should have User-specific methods', () => {
      const userModel = new User();

      expect(typeof userModel.findByEmail).toBe('function');
      expect(typeof userModel.findByRole).toBe('function');
      expect(typeof userModel.createWithHashedPassword).toBe('function');
      expect(typeof userModel.verifyPassword).toBe('function');
      expect(typeof userModel.updateProfile).toBe('function');
      expect(typeof userModel.emailExists).toBe('function');
    });
  });

  describe('Order Model Inheritance', () => {
    test('should extend BaseModel', () => {
      const orderModel = new Order();

      expect(orderModel).toBeInstanceOf(Order);
      expect(orderModel).toBeInstanceOf(BaseModel);
      expect(orderModel).toBeInstanceOf(IRepository);
    });

    test('should have Order-specific methods', () => {
      const orderModel = new Order();

      expect(typeof orderModel.findByUser).toBe('function');
      expect(typeof orderModel.findByStatus).toBe('function');
      expect(typeof orderModel.createWithItems).toBe('function');
      expect(typeof orderModel.updateStatus).toBe('function');
      expect(typeof orderModel.getTotalSpent).toBe('function');
      expect(typeof orderModel.findRecent).toBe('function');
    });
  });

  describe('IRepository Interface', () => {
    test('should throw error when methods not implemented', () => {
      const repo = new IRepository();

      expect(async () => await repo.findAll()).rejects.toThrow('must be implemented');
      expect(async () => await repo.findById(1)).rejects.toThrow('must be implemented');
      expect(async () => await repo.create({})).rejects.toThrow('must be implemented');
      expect(async () => await repo.update(1, {})).rejects.toThrow('must be implemented');
      expect(async () => await repo.delete(1)).rejects.toThrow('must be implemented');
    });
  });
});

describe('Exception Tests', () => {

  describe('ValidationError Exception', () => {
    test('should extend Error class', () => {
      const error = new ValidationError('Test validation error', 'email', 'invalid@email');

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(ValidationError);
      expect(error.name).toBe('ValidationError');
    });

    test('should have correct properties', () => {
      const error = new ValidationError('Invalid email', 'email', 'test@');

      expect(error.message).toBe('Invalid email');
      expect(error.field).toBe('email');
      expect(error.value).toBe('test@');
      expect(error.statusCode).toBe(400);
      expect(error.timestamp).toBeDefined();
    });

    test('should convert to JSON correctly', () => {
      const error = new ValidationError('Test error', 'field1', 'value1');
      const json = error.toJSON();

      expect(json.success).toBe(false);
      expect(json.error.name).toBe('ValidationError');
      expect(json.error.message).toBe('Test error');
      expect(json.error.field).toBe('field1');
    });

    test('should validate email correctly', () => {
      expect(() => ValidationError.validateEmail('valid@email.com')).not.toThrow();
      expect(() => ValidationError.validateEmail('invalid-email')).toThrow(ValidationError);
      expect(() => ValidationError.validateEmail('')).toThrow(ValidationError);
    });

    test('should validate password correctly', () => {
      expect(() => ValidationError.validatePassword('password123')).not.toThrow();
      expect(() => ValidationError.validatePassword('12345')).toThrow('at least 6 characters');
      expect(() => ValidationError.validatePassword('')).toThrow(ValidationError);
    });
  });

  describe('NotFoundError Exception', () => {
    test('should extend Error class', () => {
      const error = new NotFoundError('Product', 123);

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(NotFoundError);
      expect(error.name).toBe('NotFoundError');
    });

    test('should have correct properties', () => {
      const error = new NotFoundError('User', 456);

      expect(error.resource).toBe('User');
      expect(error.identifier).toBe(456);
      expect(error.statusCode).toBe(404);
      expect(error.message).toContain('User');
      expect(error.message).toContain('456');
    });

    test('should convert to JSON correctly', () => {
      const error = new NotFoundError('Order', 789);
      const json = error.toJSON();

      expect(json.success).toBe(false);
      expect(json.error.name).toBe('NotFoundError');
      expect(json.error.resource).toBe('Order');
      expect(json.error.identifier).toBe(789);
    });

    test('should have helper methods for different resources', () => {
      expect(() => NotFoundError.product(1)).toThrow(NotFoundError);
      expect(() => NotFoundError.user(2)).toThrow(NotFoundError);
      expect(() => NotFoundError.order(3)).toThrow(NotFoundError);
      expect(() => NotFoundError.category(4)).toThrow(NotFoundError);
      expect(() => NotFoundError.reservation(5)).toThrow(NotFoundError);
      expect(() => NotFoundError.allergen(6)).toThrow(NotFoundError);
    });

    test('should assert existence correctly', () => {
      const existingResource = { id: 1, name: 'Test' };
      const nullResource = null;

      expect(() => NotFoundError.assertExists(existingResource, 'Product', 1)).not.toThrow();
      expect(() => NotFoundError.assertExists(nullResource, 'Product', 1)).toThrow(NotFoundError);
    });
  });
});

describe('Model Integration Tests', () => {
  test('should demonstrate complete inheritance chain', () => {
    const productModel = new Product();

    // Product -> BaseModel -> IRepository
    expect(productModel).toBeInstanceOf(Product);
    expect(productModel).toBeInstanceOf(BaseModel);
    expect(productModel).toBeInstanceOf(IRepository);

    // Verifică că are metodele din toate nivelurile
    expect(typeof productModel.findAllWithDetails).toBe('function'); // Product
    expect(typeof productModel.findAll).toBe('function'); // BaseModel
  });

  test('should demonstrate exception inheritance chain', () => {
    const validationError = new ValidationError('Test');
    const notFoundError = new NotFoundError('Resource', 1);

    // Ambele extind Error
    expect(validationError).toBeInstanceOf(Error);
    expect(notFoundError).toBeInstanceOf(Error);

    // Dar sunt tipuri diferite
    expect(validationError).toBeInstanceOf(ValidationError);
    expect(notFoundError).toBeInstanceOf(NotFoundError);
  });
});
