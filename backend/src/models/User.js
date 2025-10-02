const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: [true, 'Nome richiesto'],
    trim: true,
    maxlength: [50, 'Nome non può superare 50 caratteri']
  },
  cognome: {
    type: String,
    required: [true, 'Cognome richiesto'],
    trim: true,
    maxlength: [50, 'Cognome non può superare 50 caratteri']
  },
  email: {
    type: String,
    required: [true, 'Email richiesta'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Inserisci un email valida'
    ]
  },
  password: {
    type: String,
    required: [true, 'Password richiesta'],
    minlength: [6, 'Password deve essere di almeno 6 caratteri'],
    select: false
  },
  telefono: {
    type: String,
    required: [true, 'Telefono richiesto'],
    match: [/^\+?[\d\s-()]+$/, 'Inserisci un numero di telefono valido']
  },
  dataNascita: {
    type: Date,
    required: [true, 'Data di nascita richiesta']
  },
  indirizzo: {
    via: {
      type: String,
      required: [true, 'Indirizzo richiesto']
    },
    citta: {
      type: String,
      required: [true, 'Città richiesta']
    },
    cap: {
      type: String,
      required: [true, 'CAP richiesto'],
      match: [/^\d{5}$/, 'CAP deve essere di 5 cifre']
    },
    provincia: {
      type: String,
      required: [true, 'Provincia richiesta'],
      uppercase: true,
      maxlength: 2
    },
    coordinate: {
      lat: Number,
      lng: Number
    }
  },
  role: {
    type: String,
    enum: ['cliente', 'bar_owner', 'admin'],
    default: 'cliente'
  },
  avatar: {
    type: String,
    default: null
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  isPhoneVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  ultimoAccesso: {
    type: Date,
    default: Date.now
  },
  preferenze: {
    cocktailPreferiti: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cocktail'
    }],
    barPreferiti: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bar'
    }],
    notifichePush: {
      type: Boolean,
      default: true
    },
    notificheEmail: {
      type: Boolean,
      default: true
    }
  },
  // Per Bar Owner
  bar: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bar',
    required: function() {
      return this.role === 'bar_owner';
    }
  },
  partitaIva: {
    type: String,
    required: function() {
      return this.role === 'bar_owner';
    },
    match: [/^[0-9]{11}$/, 'Partita IVA deve essere di 11 cifre']
  }
}, {
  timestamps: true
});

// Index per performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ 'indirizzo.coordinate': '2dsphere' });

// Encrypt password using bcrypt
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Get full name
userSchema.virtual('nomeCompleto').get(function() {
  return `${this.nome} ${this.cognome}`;
});

// Ensure virtual fields are serialized
userSchema.set('toJSON', {
  virtuals: true
});

module.exports = mongoose.model('User', userSchema);

