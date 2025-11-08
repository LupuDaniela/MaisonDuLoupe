const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 500,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 20, 
  message: {
    success: false,
    message: 'Too many login attempts, please try again later.'
  },
  skipSuccessfulRequests: true,
});

const sanitizeInput = (req, res, next) => {
  const skipPaths = ['/api/upload', '/uploads'];
  if (skipPaths.some(path => req.path.startsWith(path))) {
    return next();
  }

  if (req.body) {
    for (let key in req.body) {
      const skipFields = ['imageUrl', 'image_url', 'deliveryAddress', 'status'];
      if (skipFields.includes(key)) {
        continue;
      }

      if (typeof req.body[key] === 'string') {
        req.body[key] = req.body[key]
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#x27;');
      }
    }
  }
  next();
};

const validateSQLParams = (req, res, next) => {
  const skipPaths = ['/api/upload', '/uploads'];
  if (skipPaths.some(path => req.path.startsWith(path))) {
    return next();
  }

  const sqlInjectionPattern = /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION)\b.*\b(FROM|INTO|WHERE|SET|TABLE|VALUES)\b|--;|\/\*|\*\/|xp_|sp_)/gi;
  
  const checkValue = (value) => {
    if (typeof value !== 'string') return false;
    
    if (value.match(/\.(jpg|jpeg|png|gif|webp|pdf|doc|docx|txt)$/i)) {
      return false;
    }
    
    if (value.match(/^https?:\/\//i)) {
      return false;
    }
    
    if (value.includes('@') && value.includes('.')) {
      return false;
    }
    
    if (value.match(/^data:image\//)) {
      return false;
    }
    
    return sqlInjectionPattern.test(value);
  };

  for (let key in req.body) {
    if (checkValue(req.body[key])) {
      console.log('⚠️ SQL Injection attempt detected in body:', key, req.body[key]);
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid input detected. Possible SQL injection attempt.' 
      });
    }
  }

  for (let key in req.query) {
    if (checkValue(req.query[key])) {
      console.log('⚠️ SQL Injection attempt detected in query:', key, req.query[key]);
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid input detected. Possible SQL injection attempt.' 
      });
    }
  }

  next();
};

const securityErrorHandler = (err, req, res, next) => {
  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: err.errors
    });
  }

  next(err);
};

module.exports = {
  limiter,
  authLimiter,
  sanitizeInput,
  validateSQLParams,
  securityErrorHandler
};