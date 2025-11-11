/**
 * NotFoundError - Excepție custom pentru resurse negăsite
 * Extinde clasa Error (MOȘTENIRE)
 *
 * Folosită pentru a arunca erori când o resursă solicitată nu este găsită în baza de date
 */

class NotFoundError extends Error {
  constructor(resource, identifier = null) {
    const message = identifier
      ? `${resource} with identifier '${identifier}' not found`
      : `${resource} not found`;

    super(message);
    this.name = 'NotFoundError';
    this.statusCode = 404; // Not Found
    this.resource = resource; // Tipul resursei (ex: 'Product', 'User', 'Order')
    this.identifier = identifier; // ID-ul sau identificatorul resursei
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
        resource: this.resource,
        identifier: this.identifier,
        statusCode: this.statusCode,
        timestamp: this.timestamp
      }
    };
  }

  /**
   * Helper pentru a arunca eroare când un produs nu este găsit
   * @param {number|string} productId - ID-ul produsului
   * @throws {NotFoundError}
   */
  static product(productId) {
    throw new NotFoundError('Product', productId);
  }

  /**
   * Helper pentru a arunca eroare când un utilizator nu este găsit
   * @param {number|string} userId - ID-ul utilizatorului
   * @throws {NotFoundError}
   */
  static user(userId) {
    throw new NotFoundError('User', userId);
  }

  /**
   * Helper pentru a arunca eroare când o comandă nu este găsită
   * @param {number|string} orderId - ID-ul comenzii
   * @throws {NotFoundError}
   */
  static order(orderId) {
    throw new NotFoundError('Order', orderId);
  }

  /**
   * Helper pentru a arunca eroare când o categorie nu este găsită
   * @param {number|string} categoryId - ID-ul categoriei
   * @throws {NotFoundError}
   */
  static category(categoryId) {
    throw new NotFoundError('Category', categoryId);
  }

  /**
   * Helper pentru a arunca eroare când o rezervare nu este găsită
   * @param {number|string} reservationId - ID-ul rezervării
   * @throws {NotFoundError}
   */
  static reservation(reservationId) {
    throw new NotFoundError('Reservation', reservationId);
  }

  /**
   * Helper pentru a arunca eroare când un alergen nu este găsit
   * @param {number|string} allergenId - ID-ul alergenului
   * @throws {NotFoundError}
   */
  static allergen(allergenId) {
    throw new NotFoundError('Allergen', allergenId);
  }

  /**
   * Verifică dacă o resursă există și aruncă eroare dacă nu
   * @param {*} resource - Resursa de verificat
   * @param {string} resourceType - Tipul resursei
   * @param {number|string} identifier - Identificatorul resursei
   * @throws {NotFoundError}
   */
  static assertExists(resource, resourceType, identifier) {
    if (!resource) {
      throw new NotFoundError(resourceType, identifier);
    }
  }
}

module.exports = NotFoundError;
