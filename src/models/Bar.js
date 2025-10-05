const mongoose = require('mongoose');

const barSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: [true, 'Nome bar richiesto'],
    trim: true,
    maxlength: [100, 'Nome bar non può superare 100 caratteri']
  },
  descrizione: {
    type: String,
    required: [true, 'Descrizione richiesta'],
    maxlength: [500, 'Descrizione non può superare 500 caratteri']
  },
  proprietario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Proprietario richiesto']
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
      lat: {
        type: Number,
        required: [true, 'Latitudine richiesta']
      },
      lng: {
        type: Number,
        required: [true, 'Longitudine richiesta']
      }
    }
  },
  contatti: {
    telefono: {
      type: String,
      required: [true, 'Telefono richiesto'],
      match: [/^\+?[\d\s-()]+$/, 'Inserisci un numero di telefono valido']
    },
    email: {
      type: String,
      required: [true, 'Email richiesta'],
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Inserisci un email valida'
      ]
    },
    sitoWeb: {
      type: String,
      match: [/^https?:\/\/.+/, 'Sito web deve iniziare con http:// o https://']
    }
  },
  orari: {
    lunedi: { apertura: String, chiusura: String, chiuso: { type: Boolean, default: false } },
    martedi: { apertura: String, chiusura: String, chiuso: { type: Boolean, default: false } },
    mercoledi: { apertura: String, chiusura: String, chiuso: { type: Boolean, default: false } },
    giovedi: { apertura: String, chiusura: String, chiuso: { type: Boolean, default: false } },
    venerdi: { apertura: String, chiusura: String, chiuso: { type: Boolean, default: false } },
    sabato: { apertura: String, chiusura: String, chiuso: { type: Boolean, default: false } },
    domenica: { apertura: String, chiusura: String, chiuso: { type: Boolean, default: false } }
  },
  immagini: [{
    url: {
      type: String,
      required: true
    },
    alt: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  rating: {
    media: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    totale: {
      type: Number,
      default: 0
    }
  },
  isAttivo: {
    type: Boolean,
    default: true
  },
  isAperto: {
    type: Boolean,
    default: false
  },
  isConsegnaDisponibile: {
    type: Boolean,
    default: true
  },
  isRitiroDisponibile: {
    type: Boolean,
    default: true
  },
  costiConsegna: {
    minimo: {
      type: Number,
      default: 0,
      min: 0
    },
    costo: {
      type: Number,
      default: 0,
      min: 0
    },
    tempoStimato: {
      type: Number,
      default: 30,
      min: 5
    }
  },
  raggioConsegna: {
    type: Number,
    default: 5,
    min: 1,
    max: 50
  },
  commissione: {
    type: Number,
    default: 15,
    min: 0,
    max: 50
  },
  statistiche: {
    ordiniTotali: {
      type: Number,
      default: 0
    },
    fatturatoTotale: {
      type: Number,
      default: 0
    },
    ordiniOggi: {
      type: Number,
      default: 0
    },
    fatturatoOggi: {
      type: Number,
      default: 0
    }
  },
  tags: [{
    type: String,
    enum: ['cocktail', 'wine', 'beer', 'aperitivo', 'dopo_cena', 'live_music', 'terrazza', 'vista', 'storico', 'moderno', 'vintage', 'lounge', 'rooftop', 'underground']
  }],
  servizi: [{
    type: String,
    enum: ['wifi', 'parcheggio', 'terrazza', 'aria_condizionata', 'riscaldamento', 'accessibilita', 'animali_ammessi', 'fumatori', 'no_fumatori']
  }]
}, {
  timestamps: true
});

// Index per performance e geolocalizzazione
barSchema.index({ 'indirizzo.coordinate': '2dsphere' });
barSchema.index({ isAttivo: 1, isConsegnaDisponibile: 1 });
barSchema.index({ 'rating.media': -1 });
barSchema.index({ tags: 1 });

// Virtual per distanza (calcolata dinamicamente)
barSchema.virtual('distanza').get(function() {
  return this._distanza;
});

barSchema.virtual('distanza').set(function(distanza) {
  this._distanza = distanza;
});

// Metodo per verificare se il bar è aperto ora
barSchema.methods.isApertoOra = function() {
  const now = new Date();
  const giorno = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'][now.getDay()];
  const orario = this.orari[giorno];
  
  if (orario.chiuso) return false;
  
  // Logica semplificata - in produzione si dovrebbe gestire meglio
  return orario.apertura && orario.chiusura;
};

// Metodo per calcolare distanza da coordinate
barSchema.methods.calcolaDistanza = function(lat, lng) {
  const R = 6371; // Raggio della Terra in km
  const dLat = (lat - this.indirizzo.coordinate.lat) * Math.PI / 180;
  const dLng = (lng - this.indirizzo.coordinate.lng) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(this.indirizzo.coordinate.lat * Math.PI / 180) * Math.cos(lat * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

module.exports = mongoose.model('Bar', barSchema);

