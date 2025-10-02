const Bar = require('../models/Bar');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// @desc    Get all bars
// @route   GET /api/bars
// @access  Public
const getBars = async (req, res) => {
  try {
    const { lat, lng, radius = 10, limit = 20, page = 1 } = req.query;
    
    let query = { isAttivo: true };
    
    // Se abbiamo coordinate, filtriamo per distanza
    if (lat && lng) {
      query['indirizzo.coordinate'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: radius * 1000 // radius in meters
        }
      };
    }
    
    const bars = await Bar.find(query)
      .populate('proprietario', 'nome cognome email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ 'rating.media': -1 });
    
    const total = await Bar.countDocuments(query);
    
    res.json({
      success: true,
      count: bars.length,
      total,
      data: bars
    });
  } catch (error) {
    console.error('❌ GetBars error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero dei bar'
    });
  }
};

// @desc    Get single bar
// @route   GET /api/bars/:id
// @access  Public
const getBar = async (req, res) => {
  try {
    const bar = await Bar.findById(req.params.id)
      .populate('proprietario', 'nome cognome email telefono')
      .populate({
        path: 'cocktails',
        match: { 'disponibilita.isDisponibile': true }
      });
    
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
    console.error('❌ GetBar error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero del bar'
    });
  }
};

// @desc    Create new bar
// @route   POST /api/bars
// @access  Private (Bar Owner)
const createBar = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Dati non validi',
        details: errors.array()
      });
    }
    
    const barData = {
      ...req.body,
      proprietario: req.user.id
    };
    
    const bar = await Bar.create(barData);
    
    // Aggiorna l'utente con il riferimento al bar
    await User.findByIdAndUpdate(req.user.id, { bar: bar._id });
    
    res.status(201).json({
      success: true,
      message: 'Bar creato con successo',
      data: bar
    });
  } catch (error) {
    console.error('❌ CreateBar error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante la creazione del bar'
    });
  }
};

// @desc    Update bar
// @route   PUT /api/bars/:id
// @access  Private (Bar Owner)
const updateBar = async (req, res) => {
  try {
    let bar = await Bar.findById(req.params.id);
    
    if (!bar) {
      return res.status(404).json({
        success: false,
        error: 'Bar non trovato'
      });
    }
    
    // Verifica che l'utente sia il proprietario
    if (bar.proprietario.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Non autorizzato a modificare questo bar'
      });
    }
    
    bar = await Bar.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    
    res.json({
      success: true,
      message: 'Bar aggiornato con successo',
      data: bar
    });
  } catch (error) {
    console.error('❌ UpdateBar error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante l\'aggiornamento del bar'
    });
  }
};

// @desc    Delete bar
// @route   DELETE /api/bars/:id
// @access  Private (Bar Owner)
const deleteBar = async (req, res) => {
  try {
    const bar = await Bar.findById(req.params.id);
    
    if (!bar) {
      return res.status(404).json({
        success: false,
        error: 'Bar non trovato'
      });
    }
    
    // Verifica che l'utente sia il proprietario
    if (bar.proprietario.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Non autorizzato a eliminare questo bar'
      });
    }
    
    await Bar.findByIdAndDelete(req.params.id);
    
    res.json({
      success: true,
      message: 'Bar eliminato con successo'
    });
  } catch (error) {
    console.error('❌ DeleteBar error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante l\'eliminazione del bar'
    });
  }
};

// @desc    Get bar menu (cocktails)
// @route   GET /api/bars/:id/menu
// @access  Public
const getBarMenu = async (req, res) => {
  try {
    const bar = await Bar.findById(req.params.id);
    
    if (!bar) {
      return res.status(404).json({
        success: false,
        error: 'Bar non trovato'
      });
    }
    
    const cocktails = await Cocktail.find({ 
      bar: req.params.id,
      'disponibilita.isDisponibile': true 
    }).sort({ 'rating.media': -1 });
    
    res.json({
      success: true,
      count: cocktails.length,
      data: cocktails
    });
  } catch (error) {
    console.error('❌ GetBarMenu error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero del menu'
    });
  }
};

module.exports = {
  getBars,
  getBar,
  createBar,
  updateBar,
  deleteBar,
  getBarMenu
};
