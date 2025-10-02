const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getCocktails,
  getCocktail,
  createCocktail,
  updateCocktail,
  deleteCocktail,
  getCocktailsByCategory,
  getPopularCocktails
} = require('../controllers/cocktailController');

const router = express.Router();

// @route   GET /api/cocktails
// @desc    Get all cocktails
// @access  Public
router.get('/', getCocktails);

// @route   GET /api/cocktails/popular
// @desc    Get popular cocktails
// @access  Public
router.get('/popular', getPopularCocktails);

// @route   GET /api/cocktails/category/:category
// @desc    Get cocktails by category
// @access  Public
router.get('/category/:category', getCocktailsByCategory);

// @route   GET /api/cocktails/:id
// @desc    Get single cocktail
// @access  Public
router.get('/:id', getCocktail);

// @route   POST /api/cocktails
// @desc    Create new cocktail
// @access  Private (Bar Owner)
router.post('/', protect, createCocktail);

// @route   PUT /api/cocktails/:id
// @desc    Update cocktail
// @access  Private (Bar Owner)
router.put('/:id', protect, updateCocktail);

// @route   DELETE /api/cocktails/:id
// @desc    Delete cocktail
// @access  Private (Bar Owner)
router.delete('/:id', protect, deleteCocktail);

module.exports = router;

