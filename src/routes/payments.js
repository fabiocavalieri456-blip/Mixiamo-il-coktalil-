const express = require('express');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Placeholder for payment routes
// These will be implemented in future iterations

// @route   POST /api/payments/create-intent
// @desc    Create payment intent
// @access  Private
router.post('/create-intent', protect, (req, res) => {
  res.json({
    success: true,
    message: 'Payment routes - Coming soon'
  });
});

module.exports = router;



