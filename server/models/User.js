const BaseModel = require('./BaseModel');
const db = require('../db');
const bcrypt = require('bcryptjs');

/**
 * User Model
 * Extinde BaseModel (MOȘTENIRE)
 * Gestionează operațiile legate de utilizatori
 */

class User extends BaseModel {
  constructor() {
    super('users', 'user_id');
  }

  /**
   * Găsește un utilizator după email
   * @param {string} email - Email-ul utilizatorului
   * @returns {Promise<Object|null>}
   */
  async findByEmail(email) {
    try {
      const result = await db.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );
      return result.rows[0] || null;
    } catch (error) {
      throw new Error(`Error finding user by email: ${error.message}`);
    }
  }

  /**
   * Găsește utilizatori după rol
   * @param {string} role - Rolul utilizatorului (client/employee)
   * @returns {Promise<Array>}
   */
  async findByRole(role) {
    try {
      const result = await db.query(
        'SELECT user_id, first_name, last_name, email, role, created_at FROM users WHERE role = $1',
        [role]
      );
      return result.rows;
    } catch (error) {
      throw new Error(`Error finding users by role: ${error.message}`);
    }
  }

  /**
   * Creează un nou utilizator cu parolă hash-uită
   * @param {Object} userData - Datele utilizatorului
   * @returns {Promise<Object>}
   */
  async createWithHashedPassword(userData) {
    try {
      const { firstName, lastName, email, password, phoneNumber, deliveryAddress, role } = userData;

      // Hash parola
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const result = await db.query(`
        INSERT INTO users (first_name, last_name, email, password_hash, phone_number, delivery_address, role)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING user_id, first_name, last_name, email, role, created_at
      `, [firstName, lastName, email, passwordHash, phoneNumber, deliveryAddress, role || 'client']);

      return result.rows[0];
    } catch (error) {
      throw new Error(`Error creating user: ${error.message}`);
    }
  }

  /**
   * Verifică parola utilizatorului
   * @param {string} email - Email-ul utilizatorului
   * @param {string} password - Parola de verificat
   * @returns {Promise<Object|null>}
   */
  async verifyPassword(email, password) {
    try {
      const user = await this.findByEmail(email);
      if (!user) {
        return null;
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return null;
      }

      // Returnează utilizatorul fără parola hash
      const { password_hash, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      throw new Error(`Error verifying password: ${error.message}`);
    }
  }

  /**
   * Actualizează profilul utilizatorului
   * @param {number} userId - ID-ul utilizatorului
   * @param {Object} profileData - Datele profilului
   * @returns {Promise<Object>}
   */
  async updateProfile(userId, profileData) {
    try {
      const { firstName, lastName, phoneNumber, deliveryAddress } = profileData;

      const result = await db.query(`
        UPDATE users
        SET
          first_name = COALESCE($1, first_name),
          last_name = COALESCE($2, last_name),
          phone_number = COALESCE($3, phone_number),
          delivery_address = COALESCE($4, delivery_address)
        WHERE user_id = $5
        RETURNING user_id, first_name, last_name, email, phone_number, delivery_address, role
      `, [firstName, lastName, phoneNumber, deliveryAddress, userId]);

      return result.rows[0];
    } catch (error) {
      throw new Error(`Error updating user profile: ${error.message}`);
    }
  }

  /**
   * Verifică dacă un email există deja
   * @param {string} email - Email-ul de verificat
   * @returns {Promise<boolean>}
   */
  async emailExists(email) {
    try {
      const user = await this.findByEmail(email);
      return user !== null;
    } catch (error) {
      throw new Error(`Error checking email existence: ${error.message}`);
    }
  }
}

module.exports = User;
