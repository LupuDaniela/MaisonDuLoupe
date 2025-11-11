const IRepository = require('../interfaces/IRepository');
const db = require('../db');

/**
 * BaseModel - Clasa de bază pentru toate modelele
 * Implementează interfața IRepository
 * Folosește moștenire pentru a partaja funcționalitatea comună între modele
 */

class BaseModel extends IRepository {
  constructor(tableName, primaryKey = 'id') {
    super();
    this.tableName = tableName;
    this.primaryKey = primaryKey;
  }

  /**
   * Găsește toate înregistrările din tabel
   * @returns {Promise<Array>}
   */
  async findAll() {
    try {
      const query = `SELECT * FROM ${this.tableName} ORDER BY ${this.primaryKey}`;
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      throw new Error(`Error finding all records from ${this.tableName}: ${error.message}`);
    }
  }

  /**
   * Găsește o înregistrare după ID
   * @param {number} id - ID-ul înregistrării
   * @returns {Promise<Object|null>}
   */
  async findById(id) {
    try {
      const query = `SELECT * FROM ${this.tableName} WHERE ${this.primaryKey} = $1`;
      const result = await db.query(query, [id]);
      return result.rows[0] || null;
    } catch (error) {
      throw new Error(`Error finding record by ID from ${this.tableName}: ${error.message}`);
    }
  }

  /**
   * Creează o nouă înregistrare
   * @param {Object} data - Datele înregistrării
   * @returns {Promise<Object>}
   */
  async create(data) {
    try {
      const keys = Object.keys(data);
      const values = Object.values(data);
      const placeholders = keys.map((_, index) => `$${index + 1}`).join(', ');
      const columns = keys.join(', ');

      const query = `
        INSERT INTO ${this.tableName} (${columns})
        VALUES (${placeholders})
        RETURNING *
      `;

      const result = await db.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error creating record in ${this.tableName}: ${error.message}`);
    }
  }

  /**
   * Actualizează o înregistrare existentă
   * @param {number} id - ID-ul înregistrării
   * @param {Object} data - Datele actualizate
   * @returns {Promise<Object>}
   */
  async update(id, data) {
    try {
      const keys = Object.keys(data);
      const values = Object.values(data);

      const setClause = keys.map((key, index) => `${key} = $${index + 1}`).join(', ');

      const query = `
        UPDATE ${this.tableName}
        SET ${setClause}
        WHERE ${this.primaryKey} = $${keys.length + 1}
        RETURNING *
      `;

      const result = await db.query(query, [...values, id]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error updating record in ${this.tableName}: ${error.message}`);
    }
  }

  /**
   * Șterge o înregistrare
   * @param {number} id - ID-ul înregistrării
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    try {
      const query = `DELETE FROM ${this.tableName} WHERE ${this.primaryKey} = $1`;
      const result = await db.query(query, [id]);
      return result.rowCount > 0;
    } catch (error) {
      throw new Error(`Error deleting record from ${this.tableName}: ${error.message}`);
    }
  }

  /**
   * Numără toate înregistrările din tabel
   * @returns {Promise<number>}
   */
  async count() {
    try {
      const query = `SELECT COUNT(*) as total FROM ${this.tableName}`;
      const result = await db.query(query);
      return parseInt(result.rows[0].total);
    } catch (error) {
      throw new Error(`Error counting records in ${this.tableName}: ${error.message}`);
    }
  }

  /**
   * Verifică dacă există o înregistrare cu ID-ul specificat
   * @param {number} id - ID-ul înregistrării
   * @returns {Promise<boolean>}
   */
  async exists(id) {
    try {
      const record = await this.findById(id);
      return record !== null;
    } catch (error) {
      throw new Error(`Error checking existence in ${this.tableName}: ${error.message}`);
    }
  }
}

module.exports = BaseModel;
