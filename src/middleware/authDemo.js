const jwt = require('jsonwebtoken');

// Demo users (in memoria) - stesso array del controller
const demoUsers = [
  {
    _id: 'demo-user-1',
    nome: 'Mario',
    cognome: 'Rossi',
    email: 'mario@test.com',
    role: 'cliente',
    isActive: true,
    telefono: '+39 333 123 4567',
    dataNascita: new Date('1990-05-15'),
    indirizzo: {
      via: 'Via Roma 123',
      citta: 'Milano',
      cap: '20100',
      provincia: 'MI',
      coordinate: { lat: 45.4642, lng: 9.1900 }
    },
    isEmailVerified: true,
    isPhoneVerified: true,
    ultimoAccesso: new Date()
  },
  {
    _id: 'demo-user-2',
    nome: 'Giuseppe',
    cognome: 'Verdi',
    email: 'giuseppe@bar.com',
    role: 'bar_owner',
    isActive: true,
    telefono: '+39 333 987 6543',
    dataNascita: new Date('1985-03-20'),
    indirizzo: {
      via: 'Via Brera 45',
      citta: 'Milano',
      cap: '20121',
      provincia: 'MI',
      coordinate: { lat: 45.4719, lng: 9.1881 }
    },
    partitaIva: '12345678901',
    bar: 'demo-bar-1',
    isEmailVerified: true,
    isPhoneVerified: true,
    ultimoAccesso: new Date()
  },
  {
    _id: 'demo-user-3',
    nome: 'Fabio',
    cognome: 'Cavalieri',
    email: 'fabio.cavalieri@libero.it',
    role: 'cliente',
    isActive: true,
    telefono: '+39 333 123 4567',
    dataNascita: new Date('1990-05-15'),
    indirizzo: {
      via: 'Via Roma 123',
      citta: 'Milano',
      cap: '20100',
      provincia: 'MI',
      coordinate: { lat: 45.4642, lng: 9.1900 }
    },
    isEmailVerified: true,
    isPhoneVerified: true,
    ultimoAccesso: new Date()
  },
  {
    _id: 'demo-user-4',
    nome: 'Jumbo',
    cognome: 'Malboro',
    email: 'jumbomalboro@gmail.com',
    role: 'bar_owner',
    isActive: true,
    telefono: '+39 333 987 6543',
    dataNascita: new Date('1988-08-20'),
    indirizzo: {
      via: 'Via Torino 456',
      citta: 'Milano',
      cap: '20100',
      provincia: 'MI',
      coordinate: { lat: 45.4642, lng: 9.1900 }
    },
    isEmailVerified: true,
    isPhoneVerified: true,
    ultimoAccesso: new Date()
  }
];

// Protect routes
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from demo users
      console.log('🔍 Looking for user ID:', decoded.id);
      console.log('🔍 Available users:', demoUsers.map(u => u._id));
      const user = demoUsers.find(u => u._id === decoded.id);
      console.log('🔍 Found user:', user ? 'YES' : 'NO');
      
      if (!user) {
        console.log('❌ User not found:', decoded.id);
        return res.status(401).json({
          success: false,
          error: 'Utente non trovato'
        });
      }

      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          error: 'Account disattivato'
        });
      }

      req.user = user;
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
