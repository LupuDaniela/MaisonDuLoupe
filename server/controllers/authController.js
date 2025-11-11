const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const User = require('../models/User');
const { ValidationError, NotFoundError } = require('../exceptions');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};


exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, phoneNumber, deliveryAddress, role } = req.body;

    // Folosim ValidationError pentru validări
    try {
      ValidationError.validateRequiredFields(req.body, ['firstName', 'lastName', 'email', 'password']);
      ValidationError.validateEmail(email);
      ValidationError.validatePassword(password);
      if (phoneNumber) {
        ValidationError.validatePhoneNumber(phoneNumber);
      }
    } catch (validationError) {
      return res.status(validationError.statusCode).json(validationError.toJSON());
    }

    const userModel = new User();

    // Verificăm dacă email-ul există deja
    const emailExists = await userModel.emailExists(email);
    if (emailExists) {
      const error = new ValidationError('User already exists with this email', 'email', email);
      return res.status(error.statusCode).json(error.toJSON());
    }

    // Creăm utilizatorul cu parola hash-uită
    const user = await userModel.createWithHashedPassword({
      firstName,
      lastName,
      email,
      password,
      phoneNumber,
      deliveryAddress,
      role: role || 'client'
    });

    const token = generateToken(user.user_id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user.user_id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: error.message
    });
  }
};


exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validare
    try {
      ValidationError.validateRequiredFields(req.body, ['email', 'password']);
      ValidationError.validateEmail(email);
    } catch (validationError) {
      return res.status(validationError.statusCode).json(validationError.toJSON());
    }

    const userModel = new User();

    // Verificăm parola folosind modelul User
    const user = await userModel.verifyPassword(email, password);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const token = generateToken(user.user_id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.user_id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        role: user.role,
        phoneNumber: user.phone_number,
        deliveryAddress: user.delivery_address
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: error.message
    });
  }
};


exports.getProfile = async (req, res) => {
  try {
    const userModel = new User();
    const user = await userModel.findById(req.user.user_id);

    if (!user) {
      throw NotFoundError.user(req.user.user_id);
    }

    res.json({
      success: true,
      data: {
        id: user.user_id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        phoneNumber: user.phone_number,
        deliveryAddress: user.delivery_address,
        role: user.role,
        createdAt: user.created_at
      }
    });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return res.status(error.statusCode).json(error.toJSON());
    }

    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


exports.updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phoneNumber, deliveryAddress } = req.body;

    // Validare telefon dacă este furnizat
    if (phoneNumber) {
      try {
        ValidationError.validatePhoneNumber(phoneNumber);
      } catch (validationError) {
        return res.status(validationError.statusCode).json(validationError.toJSON());
      }
    }

    const userModel = new User();
    const user = await userModel.updateProfile(req.user.user_id, {
      firstName,
      lastName,
      phoneNumber,
      deliveryAddress
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: user.user_id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        phoneNumber: user.phone_number,
        deliveryAddress: user.delivery_address,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};


exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password'
      });
    }

    const result = await db.query('SELECT * FROM users WHERE user_id = $1', [req.user.user_id]);
    const user = result.rows[0];

    const isPasswordCorrect = await bcrypt.compare(currentPassword, user.password_hash);
    
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const newPasswordHash = await bcrypt.hash(newPassword, salt);

    await db.query('UPDATE users SET password_hash = $1 WHERE user_id = $2', [newPasswordHash, req.user.user_id]);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};