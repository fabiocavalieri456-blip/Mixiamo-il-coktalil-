const express = require('express');
const { protect, authorize } = require('../middleware/authDemo');
const {
  getMyBar,
  getMyCocktails,
  getOrderStats,
  createCocktail
} = require('../controllers/barOwnerController');

const router = express.Router();

// @route   GET /api/bars/my-bar
// @desc    Get bar owner's bar
// @access  Private (Bar Owner)
router.get('/my-bar', protect, authorize('bar_owner'), getMyBar);

// @route   GET /api/cocktails/my-cocktails
// @desc    Get bar owner's cocktails
// @access  Private (Bar Owner)
router.get('/my-cocktails', protect, authorize('bar_owner'), getMyCocktails);

// @route   GET /api/orders/stats
// @desc    Get bar owner's order stats
// @access  Private (Bar Owner)
router.get('/stats', protect, authorize('bar_owner'), getOrderStats);

// @route   POST /api/cocktails
// @desc    Create new cocktail
// @access  Private (Bar Owner)
router.post('/', protect, authorize('bar_owner'), createCocktail);

module.exports = router;
