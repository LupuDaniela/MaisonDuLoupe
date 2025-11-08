const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();
const upload = require('./middleware/upload');
const path = require('path');

const db = require('./db');
const { limiter, sanitizeInput, validateSQLParams, securityErrorHandler } = require('./middleware/security');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const allergenRoutes = require('./routes/allergens');
const menuRoutes = require('./routes/menus');
const orderRoutes = require('./routes/orders');
const reservationRoutes = require('./routes/reservations');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposedHeaders: ['Content-Length', 'X-Request-Id'],
  maxAge: 600
}));

app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'unsafe-none');
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.url}`);
  next();
});

app.use(limiter);
app.use(sanitizeInput);
app.use(validateSQLParams);

app.use('/uploads', express.static('uploads', {
  setHeaders: (res, path) => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || 'http://localhost:3000');
  }
}));

app.post('/api/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'No file uploaded' 
      });
    }

    const imageUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;
    
    res.json({
      success: true,
      message: 'Image uploaded successfully',
      imageUrl: imageUrl
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to upload image',
      error: error.message 
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    cors: 'enabled'
  });
});

console.log('📂 Registering routes...');

app.use('/api', authRoutes);
console.log('✅ Auth routes registered at /api/employees/* and /api/clients/*');

app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/allergens', allergenRoutes);
app.use('/api/menus', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reservations', reservationRoutes);

console.log('✅ All routes registered');

app.use((req, res) => {
  console.log('❌ Route not found:', req.method, req.url);
  res.status(404).json({
    success: false,
    message: 'Route not found',
    requestedUrl: req.url
  });
});

app.use(securityErrorHandler);
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

app.listen(PORT, () => {
  console.log('═══════════════════════════════════════');
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 API URL: http://localhost:${PORT}`);
  console.log(`✅ CORS enabled for: ${process.env.CORS_ORIGIN || 'http://localhost:3000'}`);
  console.log('═══════════════════════════════════════');
  console.log('Available routes:');
  console.log('  POST /api/employees/register');
  console.log('  POST /api/employees/login');
  console.log('  POST /api/clients/register');
  console.log('  POST /api/clients/login');
  console.log('  GET  /api/products');
  console.log('  GET  /api/categories');
  console.log('  GET  /api/allergens');
  console.log('  POST /api/upload');
  console.log('═══════════════════════════════════════');
});

process.on('SIGTERM', () => {
  console.log('👋 SIGTERM signal received: closing HTTP server');
  db.pool.end(() => {
    console.log('Database pool closed');
    process.exit(0);
  });
});