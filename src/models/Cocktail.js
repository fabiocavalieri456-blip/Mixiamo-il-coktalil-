const mongoose = require('mongoose');

const cocktailSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: [true, 'Nome cocktail richiesto'],
    trim: true,
    maxlength: [100, 'Nome cocktail non può superare 100 caratteri']
  },
  descrizione: {
    type: String,
    required: [true, 'Descrizione richiesta'],
    maxlength: [500, 'Descrizione non può superare 500 caratteri']
  },
  bar: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bar',
    required: [true, 'Bar richiesto']
  },
  categoria: {
    type: String,
    required: [true, 'Categoria richiesta'],
    enum: ['classico', 'signature', 'tropicale', 'sour', 'martini', 'highball', 'lowball', 'shot', 'mocktail', 'seasonal']
  },
  prezzo: {
    type: Number,
    required: [true, 'Prezzo richiesto'],
    min: [0, 'Prezzo non può essere negativo']
  },
  immagine: {
    url: {
      type: String,
      required: [true, 'Immagine richiesta']
    },
    alt: String
  },
  ingredienti: [{
    nome: {
      type: String,
      required: [true, 'Nome ingrediente richiesto']
    },
    quantita: {
      type: String,
      required: [true, 'Quantità richiesta']
    },
    unita: {
      type: String,
      enum: ['ml', 'cl', 'dash', 'gocce', 'fetta', 'pezzo', 'rametto'],
      default: 'ml'
    },
    isAlcolico: {
      type: Boolean,
      default: true
    }
  }],
  preparazione: {
    type: String,
    required: [true, 'Preparazione richiesta'],
    maxlength: [1000, 'Preparazione non può superare 1000 caratteri']
  },
  allergeni: [{
    type: String,
    enum: ['glutine', 'lattosio', 'frutta_secca', 'soia', 'uova', 'pesce', 'crostacei', 'molluschi', 'sedano', 'senape', 'sesamo', 'anidride_solforosa', 'lupini']
  }],
  valoriNutrizionali: {
    calorie: {
      type: Number,
      min: 0
    },
    alcol: {
      type: Number,
      min: 0,
      max: 100
    },
    zuccheri: {
      type: Number,
      min: 0
    }
  },
  disponibilita: {
    isDisponibile: {
      type: Boolean,
      default: true
    },
    scorte: {
      type: Number,
      default: -1, // -1 = illimitato
      min: -1
    },
    orariDisponibilita: {
      inizio: String,
      fine: String
    }
  },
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
  tags: [{
    type: String,
    enum: ['analcolico', 'piccante', 'dolce', 'amaro', 'acido', 'frizzante', 'cremoso', 'fresco', 'speziato', 'fruttato', 'erbaceo', 'affumicato', 'vintage', 'moderno', 'instagram', 'popolare']
  }],
  difficolta: {
    type: String,
    enum: ['facile', 'medio', 'difficile'],
    default: 'facile'
  },
  tempoPreparazione: {
    type: Number,
    default: 5,
    min: 1,
    max: 30
  },
  isSignature: {
    type: Boolean,
    default: false
  },
  isStagionale: {
    type: Boolean,
    default: false
  },
  stagione: {
    type: String,
    enum: ['primavera', 'estate', 'autunno', 'inverno'],
    required: function() {
      return this.isStagionale;
    }
  },
  statistiche: {
    ordiniTotali: {
      type: Number,
      default: 0
    },
    venditeOggi: {
      type: Number,
      default: 0
    },
    venditeSettimana: {
      type: Number,
      default: 0
    },
    venditeMese: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

// Index per performance
cocktailSchema.index({ bar: 1, isDisponibile: 1 });
cocktailSchema.index({ categoria: 1 });
cocktailSchema.index({ 'rating.media': -1 });
cocktailSchema.index({ tags: 1 });
cocktailSchema.index({ prezzo: 1 });

// Virtual per disponibilità in base alle scorte
cocktailSchema.virtual('isInStock').get(function() {
  if (this.disponibilita.scorte === -1) return true;
  return this.disponibilita.scorte > 0;
});

// Metodo per aggiornare statistiche
cocktailSchema.methods.aggiornaStatistiche = function(quantita = 1) {
  this.statistiche.ordiniTotali += quantita;
  this.statistiche.venditeOggi += quantita;
  this.statistiche.venditeSettimana += quantita;
  this.statistiche.venditeMese += quantita;
  return this.save();
};

// Metodo per verificare disponibilità oraria
cocktailSchema.methods.isDisponibileOra = function() {
  if (!this.disponibilita.isDisponibile) return false;
  
  const orari = this.disponibilita.orariDisponibilita;
  if (!orari.inizio || !orari.fine) return true;
  
  const now = new Date();
  const oraAttuale = now.getHours() * 60 + now.getMinutes();
  const oraInizio = this.parseTime(orari.inizio);
  const oraFine = this.parseTime(orari.fine);
  
  return oraAttuale >= oraInizio && oraAttuale <= oraFine;
};

// Helper per convertire stringa tempo in minuti
cocktailSchema.methods.parseTime = function(timeString) {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours * 60 + minutes;
};

module.exports = mongoose.model('Cocktail', cocktailSchema);

