const express = require('express');
const { protect } = require('../middleware/authDemo');
const {
  createOrder,
  getUserOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder,
  getBarOrders
} = require('../controllers/orderController');

const router = express.Router();

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post('/', protect, createOrder);

// @route   GET /api/orders
// @desc    Get user orders
// @access  Private
router.get('/', protect, getUserOrders);

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
router.get('/:id', protect, getOrder);

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private (Bar Owner)
router.put('/:id/status', protect, updateOrderStatus);

// @route   PUT /api/orders/:id/cancel
// @desc    Cancel order
// @access  Private
router.put('/:id/cancel', protect, cancelOrder);

// @route   GET /api/orders/bar/:barId
// @desc    Get bar orders
// @access  Private (Bar Owner)
router.get('/bar/:barId', protect, getBarOrders);

module.exports = router;

