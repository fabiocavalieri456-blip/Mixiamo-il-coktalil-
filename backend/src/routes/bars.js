const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getBars,
  getBar,
  createBar,
  updateBar,
  deleteBar,
  getBarMenu
} = require('../controllers/barController');

const router = express.Router();

// @route   GET /api/bars
// @desc    Get all bars
// @access  Public
router.get('/', getBars);

// @route   GET /api/bars/:id
// @desc    Get single bar
// @access  Public
router.get('/:id', getBar);

// @route   GET /api/bars/:id/menu
// @desc    Get bar menu (cocktails)
// @access  Public
router.get('/:id/menu', getBarMenu);

// @route   POST /api/bars
// @desc    Create new bar
// @access  Private (Bar Owner)
router.post('/', protect, createBar);

// @route   PUT /api/bars/:id
// @desc    Update bar
// @access  Private (Bar Owner)
router.put('/:id', protect, updateBar);

// @route   DELETE /api/bars/:id
// @desc    Delete bar
// @access  Private (Bar Owner)
router.delete('/:id', protect, deleteBar);

module.exports = router;

