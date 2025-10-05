const express = require('express');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Placeholder for user routes
// These will be implemented in future iterations

// @route   GET /api/users
// @desc    Get all users (admin only)
// @access  Private/Admin
router.get('/', protect, authorize('admin'), (req, res) => {
  res.json({
    success: true,
    message: 'User routes - Coming soon'
  });
});

module.exports = router;



