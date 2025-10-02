const Cocktail = require('../models/Cocktail');
const Bar = require('../models/Bar');
const { validationResult } = require('express-validator');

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
    
    let query = { 'disponibilita.isDisponibile': true };
    
    // Filtri
    if (bar) query.bar = bar;
    if (categoria) query.categoria = categoria;
    if (prezzoMin || prezzoMax) {
      query.prezzo = {};
      if (prezzoMin) query.prezzo.$gte = parseFloat(prezzoMin);
      if (prezzoMax) query.prezzo.$lte = parseFloat(prezzoMax);
    }
    if (tags) {
      const tagArray = tags.split(',');
      query.tags = { $in: tagArray };
    }
    if (search) {
      query.$or = [
        { nome: { $regex: search, $options: 'i' } },
        { descrizione: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    const cocktails = await Cocktail.find(query)
      .populate('bar', 'nome indirizzo rating')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ 'rating.media': -1, prezzo: 1 });
    
    const total = await Cocktail.countDocuments(query);
    
    res.json({
      success: true,
      count: cocktails.length,
      total,
      data: cocktails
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
    const cocktail = await Cocktail.findById(req.params.id)
      .populate('bar', 'nome indirizzo contatti rating');
    
    if (!cocktail) {
      return res.status(404).json({
        success: false,
        error: 'Cocktail non trovato'
      });
    }
    
    res.json({
      success: true,
      data: cocktail
    });
  } catch (error) {
    console.error('❌ GetCocktail error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero del cocktail'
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
    
    // Verifica che l'utente sia proprietario del bar
    const bar = await Bar.findOne({ 
      _id: req.body.bar, 
      proprietario: req.user.id 
    });
    
    if (!bar) {
      return res.status(403).json({
        success: false,
        error: 'Non autorizzato a creare cocktail per questo bar'
      });
    }
    
    const cocktail = await Cocktail.create(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Cocktail creato con successo',
      data: cocktail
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
    let cocktail = await Cocktail.findById(req.params.id).populate('bar');
    
    if (!cocktail) {
      return res.status(404).json({
        success: false,
        error: 'Cocktail non trovato'
      });
    }
    
    // Verifica che l'utente sia proprietario del bar
    if (cocktail.bar.proprietario.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Non autorizzato a modificare questo cocktail'
      });
    }
    
    cocktail = await Cocktail.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    
    res.json({
      success: true,
      message: 'Cocktail aggiornato con successo',
      data: cocktail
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
    const cocktail = await Cocktail.findById(req.params.id).populate('bar');
    
    if (!cocktail) {
      return res.status(404).json({
        success: false,
        error: 'Cocktail non trovato'
      });
    }
    
    // Verifica che l'utente sia proprietario del bar
    if (cocktail.bar.proprietario.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Non autorizzato a eliminare questo cocktail'
      });
    }
    
    await Cocktail.findByIdAndDelete(req.params.id);
    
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

// @desc    Get cocktails by category
// @route   GET /api/cocktails/category/:category
// @access  Public
const getCocktailsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 20, page = 1 } = req.query;
    
    const cocktails = await Cocktail.find({ 
      categoria: category,
      'disponibilita.isDisponibile': true 
    })
      .populate('bar', 'nome indirizzo rating')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ 'rating.media': -1 });
    
    const total = await Cocktail.countDocuments({ 
      categoria: category,
      'disponibilita.isDisponibile': true 
    });
    
    res.json({
      success: true,
      count: cocktails.length,
      total,
      data: cocktails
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
    const { limit = 10 } = req.query;
    
    const cocktails = await Cocktail.find({ 
      'disponibilita.isDisponibile': true 
    })
      .populate('bar', 'nome indirizzo rating')
      .sort({ 'statistiche.ordiniTotali': -1, 'rating.media': -1 })
      .limit(parseInt(limit));
    
    res.json({
      success: true,
      count: cocktails.length,
      data: cocktails
    });
  } catch (error) {
    console.error('❌ GetPopularCocktails error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero dei cocktail popolari'
    });
  }
};

module.exports = {
  getCocktails,
  getCocktail,
  createCocktail,
  updateCocktail,
  deleteCocktail,
  getCocktailsByCategory,
  getPopularCocktails
};
