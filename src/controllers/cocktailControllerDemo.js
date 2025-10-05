const { validationResult } = require('express-validator');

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
    tags: ['tropicale', 'cubano', 'fresco'],
    rating: { media: 4.6, totale: 89 },
    disponibilita: { isDisponibile: true, quantita: 30 },
    immagine: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400',
    isAttivo: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: 'demo-cocktail-3',
    nome: 'Old Fashioned',
    descrizione: 'Cocktail classico americano con bourbon, zucchero e angostura',
    bar: 'demo-bar-2',
    categoria: 'classico',
    prezzo: 14,
    ingredienti: ['Bourbon', 'Zucchero', 'Angostura Bitters', 'Arancia'],
    tags: ['classico', 'americano', 'forte'],
    rating: { media: 4.7, totale: 156 },
    disponibilita: { isDisponibile: true, quantita: 25 },
    immagine: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400',
    isAttivo: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: 'demo-cocktail-4',
    nome: 'Margarita',
    descrizione: 'Cocktail messicano con tequila, lime e triple sec',
    bar: 'demo-bar-2',
    categoria: 'tropicale',
    prezzo: 11,
    ingredienti: ['Tequila', 'Lime', 'Triple Sec', 'Sale'],
    tags: ['tropicale', 'messicano', 'acido'],
    rating: { media: 4.5, totale: 98 },
    disponibilita: { isDisponibile: true, quantita: 40 },
    immagine: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400',
    isAttivo: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: 'demo-cocktail-5',
    nome: 'Espresso Martini',
    descrizione: 'Cocktail energizzante con vodka, caffè e liquore al caffè',
    bar: 'demo-bar-1',
    categoria: 'moderno',
    prezzo: 13,
    ingredienti: ['Vodka', 'Espresso', 'Kahlua', 'Zucchero'],
    tags: ['moderno', 'energizzante', 'caffè'],
    rating: { media: 4.4, totale: 73 },
    disponibilita: { isDisponibile: true, quantita: 35 },
    immagine: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400',
    isAttivo: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: 'demo-cocktail-6',
    nome: 'Piña Colada',
    descrizione: 'Cocktail tropicale con rum, cocco e ananas',
    bar: 'demo-bar-2',
    categoria: 'tropicale',
    prezzo: 9,
    ingredienti: ['Rum', 'Latte di Cocco', 'Ananas', 'Ghiaccio'],
    tags: ['tropicale', 'dolce', 'cremoso'],
    rating: { media: 4.3, totale: 112 },
    disponibilita: { isDisponibile: true, quantita: 45 },
    immagine: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400',
    isAttivo: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Demo bars (in memoria)
const demoBars = [
  {
    _id: 'demo-bar-1',
    nome: 'Bar Brera',
    indirizzo: {
      via: 'Via Brera 45',
      citta: 'Milano',
      cap: '20121',
      provincia: 'MI'
    },
    rating: { media: 4.5, totale: 127 }
  },
  {
    _id: 'demo-bar-2',
    nome: 'Rooftop Milano',
    indirizzo: {
      via: 'Via Montenapoleone 1',
      citta: 'Milano',
      cap: '20121',
      provincia: 'MI'
    },
    rating: { media: 4.3, totale: 89 }
  }
];

// @desc    Get all cocktails
// @route   GET /api/cocktails
// @access  Public
const getCocktails = async (req, res) => {
  try {
    const { 
      bar, 
      categoria, 
      prezzoMin, 
      prezzoMax, 
      tags, 
      search,
      limit = 20, 
      page = 1 
    } = req.query;
    
    let filteredCocktails = [...demoCocktails];
    
    // Filtri
    if (bar) {
      filteredCocktails = filteredCocktails.filter(c => c.bar === bar);
    }
    if (categoria) {
      filteredCocktails = filteredCocktails.filter(c => c.categoria === categoria);
    }
    if (prezzoMin) {
      filteredCocktails = filteredCocktails.filter(c => c.prezzo >= parseFloat(prezzoMin));
    }
    if (prezzoMax) {
      filteredCocktails = filteredCocktails.filter(c => c.prezzo <= parseFloat(prezzoMax));
    }
    if (tags) {
      const tagArray = tags.split(',');
      filteredCocktails = filteredCocktails.filter(c => 
        tagArray.some(tag => c.tags.includes(tag))
      );
    }
    if (search) {
      filteredCocktails = filteredCocktails.filter(c => 
        c.nome.toLowerCase().includes(search.toLowerCase()) ||
        c.descrizione.toLowerCase().includes(search.toLowerCase()) ||
        c.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()))
      );
    }
    
    // Paginazione
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedCocktails = filteredCocktails.slice(startIndex, endIndex);
    
    // Aggiungi informazioni del bar
    const cocktailsWithBar = paginatedCocktails.map(cocktail => {
      const barInfo = demoBars.find(b => b._id === cocktail.bar);
      return {
        ...cocktail,
        bar: barInfo
      };
    });
    
    res.json({
      success: true,
      count: filteredCocktails.length,
      data: cocktailsWithBar,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: filteredCocktails.length,
        pages: Math.ceil(filteredCocktails.length / limit)
      }
    });
  } catch (error) {
    console.error('❌ GetCocktails error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero dei cocktail'
    });
  }
};

// @desc    Get single cocktail
// @route   GET /api/cocktails/:id
// @access  Public
const getCocktail = async (req, res) => {
  try {
    const cocktail = demoCocktails.find(c => c._id === req.params.id);
    
    if (!cocktail) {
      return res.status(404).json({
        success: false,
        error: 'Cocktail non trovato'
      });
    }
    
    const barInfo = demoBars.find(b => b._id === cocktail.bar);
    const cocktailWithBar = {
      ...cocktail,
      bar: barInfo
    };
    
    res.json({
      success: true,
      data: cocktailWithBar
    });
  } catch (error) {
    console.error('❌ GetCocktail error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero del cocktail'
    });
  }
};

// @desc    Get cocktails by category
// @route   GET /api/cocktails/category/:category
// @access  Public
const getCocktailsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const cocktails = demoCocktails.filter(c => c.categoria === category);
    
    const cocktailsWithBar = cocktails.map(cocktail => {
      const barInfo = demoBars.find(b => b._id === cocktail.bar);
      return {
        ...cocktail,
        bar: barInfo
      };
    });
    
    res.json({
      success: true,
      count: cocktails.length,
      data: cocktailsWithBar
    });
  } catch (error) {
    console.error('❌ GetCocktailsByCategory error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero dei cocktail per categoria'
    });
  }
};

// @desc    Get popular cocktails
// @route   GET /api/cocktails/popular
// @access  Public
const getPopularCocktails = async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    
    const popularCocktails = demoCocktails
      .sort((a, b) => b.rating.media - a.rating.media)
      .slice(0, parseInt(limit));
    
    const cocktailsWithBar = popularCocktails.map(cocktail => {
      const barInfo = demoBars.find(b => b._id === cocktail.bar);
      return {
        ...cocktail,
        bar: barInfo
      };
    });
    
    res.json({
      success: true,
      count: cocktailsWithBar.length,
      data: cocktailsWithBar
    });
  } catch (error) {
    console.error('❌ GetPopularCocktails error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero dei cocktail popolari'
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
    
    const newCocktail = {
      _id: `demo-cocktail-${Date.now()}`,
      ...req.body,
      bar: req.user._id,
      rating: { media: 0, totale: 0 },
      disponibilita: { isDisponibile: true, quantita: 0 },
      isAttivo: true,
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

// @desc    Update cocktail
// @route   PUT /api/cocktails/:id
// @access  Private (Bar Owner)
const updateCocktail = async (req, res) => {
  try {
    const cocktailIndex = demoCocktails.findIndex(c => c._id === req.params.id);
    
    if (cocktailIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Cocktail non trovato'
      });
    }
    
    const updatedCocktail = {
      ...demoCocktails[cocktailIndex],
      ...req.body,
      updatedAt: new Date()
    };
    
    demoCocktails[cocktailIndex] = updatedCocktail;
    
    res.json({
      success: true,
      message: 'Cocktail aggiornato con successo',
      data: updatedCocktail
    });
  } catch (error) {
    console.error('❌ UpdateCocktail error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante l\'aggiornamento del cocktail'
    });
  }
};

// @desc    Delete cocktail
// @route   DELETE /api/cocktails/:id
// @access  Private (Bar Owner)
const deleteCocktail = async (req, res) => {
  try {
    const cocktailIndex = demoCocktails.findIndex(c => c._id === req.params.id);
    
    if (cocktailIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Cocktail non trovato'
      });
    }
    
    demoCocktails.splice(cocktailIndex, 1);
    
    res.json({
      success: true,
      message: 'Cocktail eliminato con successo'
    });
  } catch (error) {
    console.error('❌ DeleteCocktail error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante l\'eliminazione del cocktail'
    });
  }
};

module.exports = {
  getCocktails,
  getCocktail,
  getCocktailsByCategory,
  getPopularCocktails,
  createCocktail,
  updateCocktail,
  deleteCocktail
};
