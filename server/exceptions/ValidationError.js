/**
 * ValidationError - Excepție custom pentru erori de validare
 * Extinde clasa Error (MOȘTENIRE)
 *
 * Folosită pentru a arunca erori când datele de intrare nu respectă regulile de validare
 */

class ValidationError extends Error {
  constructor(message, field = null, value = null) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400; // Bad Request
    this.field = field; // Câmpul care a eșuat validarea
    this.value = value; // Valoarea invalidă
    this.timestamp = new Date().toISOString();

    // Captează stack trace-ul pentru debugging
    Error.captureStackTrace(this, this.constructor);
  }

  /**
   * Returnează un obiect JSON cu detaliile erorii
   * @returns {Object}
   */
  toJSON() {
    return {
      success: false,
      error: {
        name: this.name,
        message: this.message,
        field: this.field,
        value: this.value,
        statusCode: this.statusCode,
        timestamp: this.timestamp
      }
    };
  }

  /**
   * Validare pentru email
   * @param {string} email - Email-ul de validat
   * @throws {ValidationError}
   */
  static validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      throw new ValidationError('Email is required', 'email', email);
    }
    if (!emailRegex.test(email)) {
      throw new ValidationError('Invalid email format', 'email', email);
    }
  }

  /**
   * Validare pentru parolă
   * @param {string} password - Parola de validat
   * @throws {ValidationError}
   */
  static validatePassword(password) {
    if (!password) {
      throw new ValidationError('Password is required', 'password');
    }
    if (password.length < 6) {
      throw new ValidationError('Password must be at least 6 characters long', 'password');
    }
  }

  /**
   * Validare pentru număr de telefon
   * @param {string} phoneNumber - Numărul de telefon
   * @throws {ValidationError}
   */
  static validatePhoneNumber(phoneNumber) {
    const phoneRegex = /^[0-9]{10}$/;
    if (phoneNumber && !phoneRegex.test(phoneNumber)) {
      throw new ValidationError('Invalid phone number format (10 digits required)', 'phoneNumber', phoneNumber);
    }
  }

  /**
   * Validare pentru preț
   * @param {number} price - Prețul de validat
   * @throws {ValidationError}
   */
  static validatePrice(price) {
    if (price === undefined || price === null) {
      throw new ValidationError('Price is required', 'price', price);
    }
    if (isNaN(price) || price < 0) {
      throw new ValidationError('Price must be a positive number', 'price', price);
    }
  }

  /**
   * Validare pentru cantitate
   * @param {number} quantity - Cantitatea de validat
   * @throws {ValidationError}
   */
  static validateQuantity(quantity) {
    if (quantity === undefined || quantity === null) {
      throw new ValidationError('Quantity is required', 'quantity', quantity);
    }
    if (isNaN(quantity) || quantity <= 0 || !Number.isInteger(Number(quantity))) {
      throw new ValidationError('Quantity must be a positive integer', 'quantity', quantity);
    }
  }

  /**
   * Validare pentru câmpuri obligatorii
   * @param {Object} data - Obiectul cu date
   * @param {Array} requiredFields - Lista câmpurilor obligatorii
   * @throws {ValidationError}
   */
  static validateRequiredFields(data, requiredFields) {
    for (const field of requiredFields) {
      if (!data[field] || data[field].toString().trim() === '') {
        throw new ValidationError(`${field} is required`, field, data[field]);
      }
    }
  }
}

module.exports = ValidationError;
