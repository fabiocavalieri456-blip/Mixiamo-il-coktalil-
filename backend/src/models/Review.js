const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  cliente: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Cliente richiesto']
  },
  bar: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bar',
    required: [true, 'Bar richiesto']
  },
  cocktail: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cocktail'
  },
  ordine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: [true, 'Ordine richiesto']
  },
  rating: {
    type: Number,
    required: [true, 'Rating richiesto'],
    min: 1,
    max: 5
  },
  commento: {
    type: String,
    maxlength: [500, 'Commento non può superare 500 caratteri']
  },
  immagini: [{
    url: String,
    alt: String
  }],
  aspetti: {
    qualita: {
      type: Number,
      min: 1,
      max: 5
    },
    servizio: {
      type: Number,
      min: 1,
      max: 5
    },
    velocita: {
      type: Number,
      min: 1,
      max: 5
    },
    rapportoQualitaPrezzo: {
      type: Number,
      min: 1,
      max: 5
    }
  },
  tags: [{
    type: String,
    enum: ['ottimo', 'buono', 'discreto', 'scarso', 'veloce', 'lento', 'caldo', 'freddo', 'fresco', 'delizioso', 'amaro', 'dolce', 'piccante', 'cremoso', 'frizzante']
  }],
  isVerificata: {
    type: Boolean,
    default: false
  },
  isPubblicata: {
    type: Boolean,
    default: true
  },
  isUtile: {
    utili: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    nonUtili: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  rispostaBar: {
    testo: {
      type: String,
      maxlength: [300, 'Risposta bar non può superare 300 caratteri']
    },
    data: {
      type: Date,
      default: Date.now
    }
  },
  isSegnalata: {
    type: Boolean,
    default: false
  },
  motivoSegnalazione: {
    type: String,
    enum: ['spam', 'inappropriato', 'falso', 'offensivo', 'altro']
  }
}, {
  timestamps: true
});

// Index per performance
reviewSchema.index({ bar: 1, rating: -1 });
reviewSchema.index({ cocktail: 1, rating: -1 });
reviewSchema.index({ cliente: 1, createdAt: -1 });
reviewSchema.index({ isPubblicata: 1, isVerificata: 1 });

// Virtual per calcolare rating medio aspetti
reviewSchema.virtual('ratingMedioAspetti').get(function() {
  const aspetti = this.aspetti;
  if (!aspetti) return this.rating;
  
  const valori = Object.values(aspetti).filter(val => val !== undefined);
  if (valori.length === 0) return this.rating;
  
  return valori.reduce((sum, val) => sum + val, 0) / valori.length;
});

// Metodo per verificare se l'utente può recensire
reviewSchema.statics.puoRecensire = async function(clienteId, ordineId) {
  const ordine = await mongoose.model('Order').findById(ordineId);
  if (!ordine) return false;
  
  if (ordine.cliente.toString() !== clienteId.toString()) return false;
  if (ordine.stato !== 'delivered') return false;
  
  const recensioneEsistente = await this.findOne({ cliente: clienteId, ordine: ordineId });
  return !recensioneEsistente;
};

// Metodo per aggiornare rating bar
reviewSchema.statics.aggiornaRatingBar = async function(barId) {
  const bar = await mongoose.model('Bar').findById(barId);
  if (!bar) return;
  
  const recensioni = await this.find({ bar: barId, isPubblicata: true });
  
  if (recensioni.length === 0) {
    bar.rating.media = 0;
    bar.rating.totale = 0;
  } else {
    const ratingTotale = recensioni.reduce((sum, review) => sum + review.rating, 0);
    bar.rating.media = ratingTotale / recensioni.length;
    bar.rating.totale = recensioni.length;
  }
  
  await bar.save();
};

// Metodo per aggiornare rating cocktail
reviewSchema.statics.aggiornaRatingCocktail = async function(cocktailId) {
  const cocktail = await mongoose.model('Cocktail').findById(cocktailId);
  if (!cocktail) return;
  
  const recensioni = await this.find({ cocktail: cocktailId, isPubblicata: true });
  
  if (recensioni.length === 0) {
    cocktail.rating.media = 0;
    cocktail.rating.totale = 0;
  } else {
    const ratingTotale = recensioni.reduce((sum, review) => sum + review.rating, 0);
    cocktail.rating.media = ratingTotale / recensioni.length;
    cocktail.rating.totale = recensioni.length;
  }
  
  await cocktail.save();
};

// Post-save middleware per aggiornare rating
reviewSchema.post('save', async function() {
  if (this.bar) {
    await this.constructor.aggiornaRatingBar(this.bar);
  }
  if (this.cocktail) {
    await this.constructor.aggiornaRatingCocktail(this.cocktail);
  }
});

module.exports = mongoose.model('Review', reviewSchema);

