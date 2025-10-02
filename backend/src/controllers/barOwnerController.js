const { validationResult } = require('express-validator');

// Demo bars (in memoria) - stesso array del controller
const demoBars = [
  {
    _id: 'demo-bar-1',
    nome: 'Bar Brera',
    descrizione: 'Bar storico nel cuore di Brera, specializzato in cocktail classici e signature drinks',
    proprietario: 'demo-user-2', // Giuseppe Verdi
    indirizzo: {
      via: 'Via Brera 45',
      citta: 'Milano',
      cap: '20121',
      provincia: 'MI',
      coordinate: { lat: 45.4719, lng: 9.1881 }
    },
    contatti: {
      telefono: '+39 02 123 4567',
      email: 'info@barbrera.com'
    },
    orari: {
      lunedi: { apertura: '18:00', chiusura: '02:00', chiuso: false },
      martedi: { apertura: '18:00', chiusura: '02:00', chiuso: false },
      mercoledi: { apertura: '18:00', chiusura: '02:00', chiuso: false },
      giovedi: { apertura: '18:00', chiusura: '02:00', chiuso: false },
      venerdi: { apertura: '18:00', chiusura: '03:00', chiuso: false },
      sabato: { apertura: '18:00', chiusura: '03:00', chiuso: false },
      domenica: { apertura: '18:00', chiusura: '01:00', chiuso: false }
    },
    immagini: [
      { url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800', alt: 'Bar Brera interno', isPrimary: true }
    ],
    rating: { media: 4.5, totale: 127 },
    isAttivo: true,
    isAperto: true,
    isConsegnaDisponibile: true,
    costiConsegna: { minimo: 25, costo: 3.5, tempoStimato: 25 },
    raggioConsegna: 5,
    commissione: 15,
    statistiche: { ordiniTotali: 0, fatturatoTotale: 0, ordiniOggi: 0, fatturatoOggi: 0 },
    tags: ['cocktail', 'aperitivo', 'storico', 'moderno'],
    servizi: ['wifi', 'aria_condizionata']
  }
];

// Demo cocktails (in memoria)
const demoCocktails = [
  {
    _id: 'demo-cocktail-1',
    nome: 'Negroni',
    descrizione: 'Il classico cocktail italiano con gin, Campari e vermouth rosso',
    bar: 'demo-bar-1',
    categoria: 'classico',
    prezzo: 12,
    ingredienti: ['Gin', 'Campari', 'Vermouth Rosso'],
    tags: ['classico', 'italiano', 'amaro'],
    rating: { media: 4.8, totale: 127 },
    disponibilita: { isDisponibile: true, quantita: 50 },
    immagine: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400',
    isAttivo: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: 'demo-cocktail-2',
    nome: 'Mojito',
    descrizione: 'Cocktail cubano con rum, menta, lime e soda',
    bar: 'demo-bar-1',
    categoria: 'tropicale',
    prezzo: 10,
    ingredienti: ['Rum Bianco', 'Menta', 'Lime', 'Soda', 'Zucchero'],
    tags: ['tropicale', 'estivo', 'fresco'],
    rating: { media: 4.6, totale: 89 },
    disponibilita: { isDisponibile: true, quantita: 30 },
    immagine: 'https://images.unsplash.com/photo-1544148103-0773bf10d330?w=400',
    isAttivo: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// @desc    Get bar owner's bar
// @route   GET /api/bars/my-bar
// @access  Private (Bar Owner)
const getMyBar = async (req, res) => {
  try {
    const bar = demoBars.find(b => b.proprietario === req.user._id);
    
    if (!bar) {
      return res.status(404).json({
        success: false,
        error: 'Bar non trovato'
      });
    }

    res.json({
      success: true,
      data: bar
    });
  } catch (error) {
    console.error('❌ GetMyBar error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero del bar'
    });
  }
};

// @desc    Get bar owner's cocktails
// @route   GET /api/cocktails/my-cocktails
// @access  Private (Bar Owner)
const getMyCocktails = async (req, res) => {
  try {
    const bar = demoBars.find(b => b.proprietario === req.user._id);
    
    if (!bar) {
      return res.status(404).json({
        success: false,
        error: 'Bar non trovato'
      });
    }

    const cocktails = demoCocktails.filter(c => c.bar === bar._id);

    res.json({
      success: true,
      count: cocktails.length,
      data: cocktails
    });
  } catch (error) {
    console.error('❌ GetMyCocktails error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero dei cocktail'
    });
  }
};

// @desc    Get bar owner's order stats
// @route   GET /api/orders/stats
// @access  Private (Bar Owner)
const getOrderStats = async (req, res) => {
  try {
    const bar = demoBars.find(b => b.proprietario === req.user._id);
    
    if (!bar) {
      return res.status(404).json({
        success: false,
        error: 'Bar non trovato'
      });
    }

    // Demo stats
    const stats = {
      ordiniOggi: 12,
      fatturatoOggi: 245.50,
      ordiniTotali: 156,
      fatturatoTotale: 3240.80,
      cocktailPiuVenduti: [
        { nome: 'Negroni', vendite: 45 },
        { nome: 'Mojito', vendite: 32 },
        { nome: 'Old Fashioned', vendite: 28 }
      ]
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('❌ GetOrderStats error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero delle statistiche'
    });
  }
};

// @desc    Create new cocktail
// @route   POST /api/cocktails
// @access  Private (Bar Owner)
const createCocktail = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Dati non validi',
        details: errors.array()
      });
    }

    const bar = demoBars.find(b => b.proprietario === req.user._id);
    
    if (!bar) {
      return res.status(404).json({
        success: false,
        error: 'Bar non trovato'
      });
    }

    const newCocktail = {
      _id: `demo-cocktail-${Date.now()}`,
      ...req.body,
      bar: bar._id,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    demoCocktails.push(newCocktail);

    res.status(201).json({
      success: true,
      message: 'Cocktail creato con successo',
      data: newCocktail
    });
  } catch (error) {
    console.error('❌ CreateCocktail error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante la creazione del cocktail'
    });
  }
};

module.exports = {
  getMyBar,
  getMyCocktails,
  getOrderStats,
  createCocktail
};
