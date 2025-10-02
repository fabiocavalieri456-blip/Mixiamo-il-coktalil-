const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  numeroOrdine: {
    type: String,
    unique: true,
    required: true
  },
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
  items: [{
    cocktail: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cocktail',
      required: [true, 'Cocktail richiesto']
    },
    quantita: {
      type: Number,
      required: [true, 'Quantità richiesta'],
      min: [1, 'Quantità deve essere almeno 1']
    },
    prezzo: {
      type: Number,
      required: [true, 'Prezzo richiesto'],
      min: [0, 'Prezzo non può essere negativo']
    },
    note: {
      type: String,
      maxlength: [200, 'Note non possono superare 200 caratteri']
    }
  }],
  indirizzoConsegna: {
    via: {
      type: String,
      required: [true, 'Indirizzo consegna richiesto']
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
    },
    noteIndirizzo: {
      type: String,
      maxlength: [200, 'Note indirizzo non possono superare 200 caratteri']
    }
  },
  tipoConsegna: {
    type: String,
    enum: ['consegna', 'ritiro'],
    default: 'consegna'
  },
  orarioConsegna: {
    type: Date,
    required: [true, 'Orario consegna richiesto']
  },
  stato: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled', 'refunded'],
    default: 'pending'
  },
  pagamento: {
    metodo: {
      type: String,
      enum: ['card', 'cash', 'paypal', 'apple_pay', 'google_pay'],
      required: [true, 'Metodo pagamento richiesto']
    },
    stato: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    },
    transazioneId: String,
    importo: {
      type: Number,
      required: [true, 'Importo richiesto'],
      min: [0, 'Importo non può essere negativo']
    },
    commissione: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  costi: {
    subtotale: {
      type: Number,
      required: [true, 'Subtotale richiesto'],
      min: 0
    },
    costoConsegna: {
      type: Number,
      default: 0,
      min: 0
    },
    commissione: {
      type: Number,
      default: 0,
      min: 0
    },
    iva: {
      type: Number,
      default: 0,
      min: 0
    },
    totale: {
      type: Number,
      required: [true, 'Totale richiesto'],
      min: 0
    }
  },
  tracking: {
    posizione: {
      lat: Number,
      lng: Number,
      indirizzo: String,
      timestamp: Date
    },
    stime: {
      preparazione: Date,
      consegna: Date
    },
    storico: [{
      stato: String,
      timestamp: Date,
      note: String,
      posizione: {
        lat: Number,
        lng: Number
      }
    }]
  },
  rider: {
    id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    nome: String,
    telefono: String,
    posizione: {
      lat: Number,
      lng: Number
    }
  },
  valutazione: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    commento: {
      type: String,
      maxlength: [500, 'Commento non può superare 500 caratteri']
    },
    dataValutazione: Date
  },
  note: {
    cliente: {
      type: String,
      maxlength: [300, 'Note cliente non possono superare 300 caratteri']
    },
    bar: {
      type: String,
      maxlength: [300, 'Note bar non possono superare 300 caratteri']
    },
    rider: {
      type: String,
      maxlength: [300, 'Note rider non possono superare 300 caratteri']
    }
  },
  promozioni: [{
    codice: String,
    sconto: Number,
    tipo: {
      type: String,
      enum: ['percentuale', 'fisso']
    }
  }],
  isUrgente: {
    type: Boolean,
    default: false
  },
  priorita: {
    type: Number,
    default: 0,
    min: 0,
    max: 10
  }
}, {
  timestamps: true
});

// Index per performance
orderSchema.index({ numeroOrdine: 1 });
orderSchema.index({ cliente: 1, createdAt: -1 });
orderSchema.index({ bar: 1, stato: 1 });
orderSchema.index({ stato: 1, createdAt: 1 });
orderSchema.index({ 'indirizzoConsegna.coordinate': '2dsphere' });

// Pre-save middleware per generare numero ordine
orderSchema.pre('save', async function(next) {
  if (this.isNew && !this.numeroOrdine) {
    const count = await this.constructor.countDocuments();
    this.numeroOrdine = `MIX${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

// Virtual per calcolare totale items
orderSchema.virtual('totaleItems').get(function() {
  return this.items.reduce((totale, item) => totale + item.quantita, 0);
});

// Metodo per aggiornare stato
orderSchema.methods.aggiornaStato = function(nuovoStato, note = '') {
  this.stato = nuovoStato;
  this.tracking.storico.push({
    stato: nuovoStato,
    timestamp: new Date(),
    note: note
  });
  return this.save();
};

// Metodo per calcolare tempo stimato
orderSchema.methods.calcolaTempoStimato = function() {
  const now = new Date();
  const tempoPreparazione = 15; // minuti
  const tempoConsegna = 20; // minuti
  
  return {
    preparazione: new Date(now.getTime() + tempoPreparazione * 60000),
    consegna: new Date(now.getTime() + (tempoPreparazione + tempoConsegna) * 60000)
  };
};

// Metodo per verificare se può essere cancellato
orderSchema.methods.puoEssereCancellato = function() {
  const statiNonCancellabili = ['preparing', 'ready', 'out_for_delivery', 'delivered'];
  return !statiNonCancellabili.includes(this.stato);
};

// Metodo per calcolare commissione
orderSchema.methods.calcolaCommissione = function() {
  const commissionePercentuale = 15; // 15%
  return (this.costi.subtotale * commissionePercentuale) / 100;
};

module.exports = mongoose.model('Order', orderSchema);

