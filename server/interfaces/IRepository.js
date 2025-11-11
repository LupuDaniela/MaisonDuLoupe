/**
 * IRepository Interface
 * Definește contractul pentru operațiile CRUD de bază
 * Aceasta este o interfață simulată în JavaScript (JS nu are interfețe native)
 */

class IRepository {
  /**
   * Găsește toate înregistrările
   * @returns {Promise<Array>}
   */
  async findAll() {
    throw new Error('Method findAll() must be implemented');
  }

  /**
   * Găsește o înregistrare după ID
   * @param {number} id - ID-ul înregistrării
   * @returns {Promise<Object>}
   */
  async findById(id) {
    throw new Error('Method findById() must be implemented');
  }

  /**
   * Creează o nouă înregistrare
   * @param {Object} data - Datele înregistrării
   * @returns {Promise<Object>}
   */
  async create(data) {
    throw new Error('Method create() must be implemented');
  }

  /**
   * Actualizează o înregistrare existentă
   * @param {number} id - ID-ul înregistrării
   * @param {Object} data - Datele actualizate
   * @returns {Promise<Object>}
   */
  async update(id, data) {
    throw new Error('Method update() must be implemented');
  }

  /**
   * Șterge o înregistrare
   * @param {number} id - ID-ul înregistrării
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    throw new Error('Method delete() must be implemented');
  }
}

module.exports = IRepository;
