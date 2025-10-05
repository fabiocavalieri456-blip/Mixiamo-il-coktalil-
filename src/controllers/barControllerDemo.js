// Demo controller per testare le funzionalità senza database
const getBars = async (req, res) => {
  try {
    const demoBars = [
      {
        _id: 'demo-bar-1',
        nome: 'Bar Brera',
        descrizione: 'Bar storico nel cuore di Brera, specializzato in cocktail classici e signature drinks',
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
        rating: { media: 4.5, totale: 127 },
        isAttivo: true,
        isAperto: true,
        isConsegnaDisponibile: true,
        costiConsegna: {
          minimo: 25,
          costo: 3.50,
          tempoStimato: 25
        },
        immagini: [{
          url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800',
          alt: 'Bar Brera interno',
          isPrimary: true
        }],
        tags: ['cocktail', 'aperitivo', 'storico', 'moderno']
      },
      {
        _id: 'demo-bar-2',
        nome: 'Rooftop Milano',
        descrizione: 'Terrazza panoramica con vista sulla città, cocktail tropicali e atmosfera esclusiva',
        indirizzo: {
          via: 'Via Montenapoleone 1',
          citta: 'Milano',
          cap: '20121',
          provincia: 'MI',
          coordinate: { lat: 45.4694, lng: 9.1950 }
        },
        contatti: {
          telefono: '+39 02 987 6543',
          email: 'info@rooftopmilano.com'
        },
        rating: { media: 4.8, totale: 89 },
        isAttivo: true,
        isAperto: true,
        isConsegnaDisponibile: true,
        costiConsegna: {
          minimo: 30,
          costo: 4.00,
          tempoStimato: 30
        },
        immagini: [{
          url: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800',
          alt: 'Rooftop Milano vista',
          isPrimary: true
        }],
        tags: ['rooftop', 'cocktail', 'vista', 'esclusivo']
      }
    ];
    
    res.json({
      success: true,
      count: demoBars.length,
      total: demoBars.length,
      data: demoBars
    });
  } catch (error) {
    console.error('❌ GetBars error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero dei bar'
    });
  }
};

const getBar = async (req, res) => {
  try {
    const barId = req.params.id;
    
    const demoBar = {
      _id: barId,
      nome: barId === 'demo-bar-1' ? 'Bar Brera' : 'Rooftop Milano',
      descrizione: barId === 'demo-bar-1' 
        ? 'Bar storico nel cuore di Brera, specializzato in cocktail classici e signature drinks'
        : 'Terrazza panoramica con vista sulla città, cocktail tropicali e atmosfera esclusiva',
      indirizzo: {
        via: barId === 'demo-bar-1' ? 'Via Brera 45' : 'Via Montenapoleone 1',
        citta: 'Milano',
        cap: '20121',
        provincia: 'MI',
        coordinate: { 
          lat: barId === 'demo-bar-1' ? 45.4719 : 45.4694, 
          lng: barId === 'demo-bar-1' ? 9.1881 : 9.1950 
        }
      },
      contatti: {
        telefono: barId === 'demo-bar-1' ? '+39 02 123 4567' : '+39 02 987 6543',
        email: barId === 'demo-bar-1' ? 'info@barbrera.com' : 'info@rooftopmilano.com'
      },
      rating: { 
        media: barId === 'demo-bar-1' ? 4.5 : 4.8, 
        totale: barId === 'demo-bar-1' ? 127 : 89 
      },
      isAttivo: true,
      isAperto: true,
      isConsegnaDisponibile: true,
      costiConsegna: {
        minimo: barId === 'demo-bar-1' ? 25 : 30,
        costo: barId === 'demo-bar-1' ? 3.50 : 4.00,
        tempoStimato: barId === 'demo-bar-1' ? 25 : 30
      },
      immagini: [{
        url: barId === 'demo-bar-1' 
          ? 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800'
          : 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800',
        alt: barId === 'demo-bar-1' ? 'Bar Brera interno' : 'Rooftop Milano vista',
        isPrimary: true
      }],
      tags: barId === 'demo-bar-1' 
        ? ['cocktail', 'aperitivo', 'storico', 'moderno']
        : ['rooftop', 'cocktail', 'vista', 'esclusivo']
    };
    
    res.json({
      success: true,
      data: demoBar
    });
  } catch (error) {
    console.error('❌ GetBar error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero del bar'
    });
  }
};

const getBarMenu = async (req, res) => {
  try {
    const barId = req.params.id;
    
    const demoCocktails = [
      {
        _id: 'demo-cocktail-1',
        nome: 'Negroni Classico',
        descrizione: 'Il cocktail italiano per eccellenza, perfetto equilibrio tra amaro e dolce',
        bar: barId,
        categoria: 'classico',
        prezzo: 12.00,
        immagine: {
          url: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400',
          alt: 'Negroni Classico'
        },
        ingredienti: [
          { nome: 'Gin', quantita: '30', unita: 'ml', isAlcolico: true },
          { nome: 'Campari', quantita: '30', unita: 'ml', isAlcolico: true },
          { nome: 'Vermouth Rosso', quantita: '30', unita: 'ml', isAlcolico: true }
        ],
        rating: { media: 4.7, totale: 45 },
        tags: ['classico', 'amaro', 'italiano', 'vintage'],
        disponibilita: { isDisponibile: true }
      },
      {
        _id: 'demo-cocktail-2',
        nome: 'Mojito Tropicale',
        descrizione: 'Mojito rivisitato con frutti tropicali, fresco e dissetante',
        bar: barId,
        categoria: 'tropicale',
        prezzo: 14.00,
        immagine: {
          url: 'https://images.unsplash.com/photo-1544148103-0773bf10d330?w=400',
          alt: 'Mojito Tropicale'
        },
        ingredienti: [
          { nome: 'Rum Bianco', quantita: '50', unita: 'ml', isAlcolico: true },
          { nome: 'Succo di lime', quantita: '20', unita: 'ml', isAlcolico: false },
          { nome: 'Menta fresca', quantita: '8', unita: 'foglie', isAlcolico: false }
        ],
        rating: { media: 4.5, totale: 32 },
        tags: ['tropicale', 'fresco', 'fruttato', 'estivo'],
        disponibilita: { isDisponibile: true }
      }
    ];
    
    res.json({
      success: true,
      count: demoCocktails.length,
      data: demoCocktails
    });
  } catch (error) {
    console.error('❌ GetBarMenu error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero del menu'
    });
  }
};

const createBar = async (req, res) => {
  res.status(501).json({
    success: false,
    error: 'Funzionalità non disponibile in modalità demo'
  });
};

const updateBar = async (req, res) => {
  res.status(501).json({
    success: false,
    error: 'Funzionalità non disponibile in modalità demo'
  });
};

const deleteBar = async (req, res) => {
  res.status(501).json({
    success: false,
    error: 'Funzionalità non disponibile in modalità demo'
  });
};

module.exports = {
  getBars,
  getBar,
  createBar,
  updateBar,
  deleteBar,
  getBarMenu
};
