const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// Demo users (in memoria)
const demoUsers = [
  {
    _id: 'demo-user-1',
    nome: 'Mario',
    cognome: 'Rossi',
    email: 'mario@test.com',
    password: 'Password123', // In produzione sarebbe hashata
    telefono: '+39 333 123 4567',
    dataNascita: new Date('1990-05-15'),
    indirizzo: {
      via: 'Via Roma 123',
      citta: 'Milano',
      cap: '20100',
      provincia: 'MI',
      coordinate: { lat: 45.4642, lng: 9.1900 }
    },
    role: 'cliente',
    isEmailVerified: true,
    isPhoneVerified: true,
    isActive: true,
    ultimoAccesso: new Date()
  },
  {
    _id: 'demo-user-2',
    nome: 'Giuseppe',
    cognome: 'Verdi',
    email: 'giuseppe@bar.com',
    password: 'Password123',
    telefono: '+39 333 987 6543',
    dataNascita: new Date('1985-03-20'),
    indirizzo: {
      via: 'Via Brera 45',
      citta: 'Milano',
      cap: '20121',
      provincia: 'MI',
      coordinate: { lat: 45.4719, lng: 9.1881 }
    },
    role: 'bar_owner',
    partitaIva: '12345678901',
    bar: 'demo-bar-1',
    isEmailVerified: true,
    isPhoneVerified: true,
    isActive: true,
    ultimoAccesso: new Date()
  },
  {
    _id: 'demo-user-3',
    nome: 'Fabio',
    cognome: 'Cavalieri',
    email: 'fabio.cavalieri@libero.it',
    password: 'Password123',
    telefono: '+39 333 123 4567',
    dataNascita: new Date('1990-05-15'),
    indirizzo: {
      via: 'Via Roma 123',
      citta: 'Milano',
      cap: '20100',
      provincia: 'MI',
      coordinate: { lat: 45.4642, lng: 9.1900 }
    },
    role: 'cliente',
    isEmailVerified: true,
    isPhoneVerified: true,
    isActive: true,
    ultimoAccesso: new Date()
  },
  {
    _id: 'demo-user-4',
    nome: 'Jumbo',
    cognome: 'Malboro',
    email: 'jumbomalboro@gmail.com',
    password: 'Password123',
    telefono: '+39 333 987 6543',
    dataNascita: new Date('1988-08-20'),
    indirizzo: {
      via: 'Via Torino 456',
      citta: 'Milano',
      cap: '20100',
      provincia: 'MI',
      coordinate: { lat: 45.4642, lng: 9.1900 }
    },
    role: 'bar_owner',
    isEmailVerified: true,
    isPhoneVerified: true,
    isActive: true,
    ultimoAccesso: new Date()
  }
];

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  // In modalità demo, disabilitiamo completamente la registrazione
  return res.status(400).json({
    success: false,
    error: 'Modalità demo attiva. Usa gli account demo esistenti: fabio.cavalieri@libero.it o jumbomalboro@gmail.com'
  });
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Dati non validi',
        details: errors.array()
      });
    }

    const { email, password } = req.body;

    // Check for user
    const user = demoUsers.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Credenziali non valide'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'Account disattivato. Contatta il supporto.'
      });
    }

    // Check password (in produzione sarebbe hashata)
    if (user.password !== password) {
      return res.status(401).json({
        success: false,
        error: 'Credenziali non valide'
      });
    }

    // Update last access
    user.ultimoAccesso = new Date();

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login effettuato con successo',
      token,
      user: {
        id: user._id,
        nome: user.nome,
        cognome: user.cognome,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified,
        ultimoAccesso: user.ultimoAccesso
      }
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il login'
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    console.log('🔍 getMe - req.user:', req.user);
    console.log('🔍 getMe - req.user._id:', req.user._id);
    console.log('🔍 getMe - req.user.id:', req.user.id);
    
    // req.user è già l'oggetto utente completo dal middleware
    const user = req.user;
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Utente non trovato'
      });
    }
    
    res.json({
      success: true,
      user: {
        id: user._id,
        nome: user.nome,
        cognome: user.cognome,
        email: user.email,
        telefono: user.telefono,
        dataNascita: user.dataNascita,
        indirizzo: user.indirizzo,
        role: user.role,
        avatar: user.avatar,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified,
        isActive: user.isActive,
        ultimoAccesso: user.ultimoAccesso,
        ...(user.role === 'bar_owner' && { partitaIva: user.partitaIva, bar: user.bar })
      }
    });
  } catch (error) {
    console.error('❌ GetMe error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero del profilo'
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { nome, cognome, telefono, indirizzo, preferenze } = req.body;
    
    const user = demoUsers.find(u => u._id === req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Utente non trovato'
      });
    }
    
    if (nome) user.nome = nome;
    if (cognome) user.cognome = cognome;
    if (telefono) user.telefono = telefono;
    if (indirizzo) user.indirizzo = { ...user.indirizzo, ...indirizzo };
    if (preferenze) user.preferenze = { ...user.preferenze, ...preferenze };
    
    res.json({
      success: true,
      message: 'Profilo aggiornato con successo',
      user: {
        id: user._id,
        nome: user.nome,
        cognome: user.cognome,
        email: user.email,
        telefono: user.telefono,
        indirizzo: user.indirizzo,
        role: user.role,
        preferenze: user.preferenze
      }
    });
  } catch (error) {
    console.error('❌ UpdateProfile error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante l\'aggiornamento del profilo'
    });
  }
};

// @desc    Change password
// @route   PUT /api/auth/password
// @access  Private
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    const user = demoUsers.find(u => u._id === req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Utente non trovato'
      });
    }
    
    // Check current password
    if (user.password !== currentPassword) {
      return res.status(400).json({
        success: false,
        error: 'Password attuale non corretta'
      });
    }
    
    // Update password
    user.password = newPassword;
    
    res.json({
      success: true,
      message: 'Password aggiornata con successo'
    });
  } catch (error) {
    console.error('❌ ChangePassword error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il cambio password'
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Logout effettuato con successo'
    });
  } catch (error) {
    console.error('❌ Logout error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il logout'
    });
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  logout
};
