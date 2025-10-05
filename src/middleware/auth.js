const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Utente non trovato'
        });
      }

      next();
    } catch (error) {
      console.error('❌ Auth error:', error);
      return res.status(401).json({
        success: false,
        error: 'Token non valido'
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Accesso negato, token richiesto'
    });
  }
};

// Grant access to specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Ruolo ${req.user.role} non autorizzato per questa risorsa`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };

