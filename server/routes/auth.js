const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { authLimiter } = require('../middleware/security');

console.log('🔐 Loading auth routes...');


router.post('/employees/register', authLimiter, async (req, res) => {
  try {
    const { firstName, lastName, email, phoneNumber, password } = req.body;
    console.log('📝 Employee Register:', email);

    const existing = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (existing.rows.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'User already exists' 
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await db.query(
      `INSERT INTO users (first_name, last_name, email, phone_number, password_hash, role) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING user_id, first_name, last_name, email, phone_number, role`,
      [firstName, lastName, email, phoneNumber, hashedPassword, 'employee']
    );

    const user = result.rows[0];
    const token = jwt.sign(
      { id: user.user_id, role: 'employee' },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    console.log('✅ Employee registered:', email);

    res.status(201).json({
      success: true,
      message: 'Employee registered successfully',
      token,
      user: {
        user_id: user.user_id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        phoneNumber: user.phone_number,
        role: 'employee'
      }
    });
  } catch (error) {
    console.error('❌ Employee register error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

router.post('/employees/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('🔐 Employee Login:', email);

    const result = await db.query(
      'SELECT * FROM users WHERE email = $1 AND role = $2', 
      [email, 'employee']
    );
    
    if (result.rows.length === 0) {
      console.log('❌ Employee not found');
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    const user = result.rows[0];
    const isValid = await bcrypt.compare(password, user.password_hash);

    if (!isValid) {
      console.log('❌ Invalid password');
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    const token = jwt.sign(
      { id: user.user_id, role: 'employee' },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    console.log('✅ Employee logged in:', email);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        user_id: user.user_id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        phoneNumber: user.phone_number,
        role: 'employee'
      }
    });
  } catch (error) {
    console.error('❌ Employee login error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});


router.post('/clients/register', authLimiter, async (req, res) => {
  try {
    const { firstName, lastName, email, phoneNumber, deliveryAddress, password } = req.body;
    console.log('📝 Client Register:', email);

    const existing = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (existing.rows.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'User already exists' 
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await db.query(
      `INSERT INTO users (first_name, last_name, email, phone_number, delivery_address, password_hash, role) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING user_id, first_name, last_name, email, phone_number, delivery_address, role`,
      [firstName, lastName, email, phoneNumber, deliveryAddress, hashedPassword, 'client']
    );

    const user = result.rows[0];
    const token = jwt.sign(
      { id: user.user_id, role: 'client' },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    console.log('✅ Client registered:', email);

    const userData = {
      user_id: user.user_id,
      userId: user.user_id,
      firstName: user.first_name,
      first_name: user.first_name,
      lastName: user.last_name,
      last_name: user.last_name,
      email: user.email,
      phoneNumber: user.phone_number,
      phone_number: user.phone_number,
      deliveryAddress: user.delivery_address,
      delivery_address: user.delivery_address,
      role: 'client'
    };

    res.status(201).json({
      success: true,
      message: 'Client registered successfully',
      token,
      user: userData
    });
  } catch (error) {
    console.error('❌ Client register error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

router.post('/clients/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('🔐 Client Login:', email);

    const result = await db.query(
      'SELECT * FROM users WHERE email = $1 AND role = $2', 
      [email, 'client']
    );
    
    if (result.rows.length === 0) {
      console.log('❌ Client not found');
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    const user = result.rows[0];
    
    console.log('📊 User from DB:', user);

    const isValid = await bcrypt.compare(password, user.password_hash);

    if (!isValid) {
      console.log('❌ Invalid password');
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    const token = jwt.sign(
      { id: user.user_id, role: 'client' },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    console.log('✅ Client logged in:', email);

    const userData = {
      user_id: user.user_id,
      userId: user.user_id,
      firstName: user.first_name,
      first_name: user.first_name,
      lastName: user.last_name,
      last_name: user.last_name,
      email: user.email,
      phoneNumber: user.phone_number,
      phone_number: user.phone_number,
      deliveryAddress: user.delivery_address,
      delivery_address: user.delivery_address,
      role: 'client'
    };

    console.log('📤 Sending user data:', userData);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userData
    });
  } catch (error) {
    console.error('❌ Client login error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

console.log('✅ Auth routes loaded (employees & clients using users table)');

module.exports = router;