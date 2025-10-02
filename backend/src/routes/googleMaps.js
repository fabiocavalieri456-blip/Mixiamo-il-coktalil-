const express = require('express');
const { protect } = require('../middleware/authDemo');
const {
  searchNearbyBars,
  getBarDetails,
  checkOnlinePresence,
  importBarFromGoogle
} = require('../controllers/googleMapsController');
const {
  testGoogleApi,
  importBarFromGoogle: importBar,
  syncBarWithGoogle
} = require('../controllers/googleImportController');

const router = express.Router();

// @route   GET /api/google-maps/nearby
// @desc    Search nearby bars with Google Maps
// @access  Public
router.get('/nearby', searchNearbyBars);

// @route   GET /api/google-maps/place/:placeId
// @desc    Get bar details from Google Maps
// @access  Public
router.get('/place/:placeId', getBarDetails);

// @route   GET /api/google-maps/place/:placeId/online-presence
// @desc    Check if bar has online presence
// @access  Public
router.get('/place/:placeId/online-presence', checkOnlinePresence);

// @route   POST /api/google-maps/import-bar
// @desc    Import bar from Google Maps to our database
// @access  Private (Bar Owner)
router.post('/import-bar', protect, importBarFromGoogle);

// @route   POST /api/google-maps/test-api
// @desc    Test Google API key
// @access  Private (Bar Owner)
router.post('/test-api', protect, testGoogleApi);

// @route   POST /api/google-maps/import-bar
// @desc    Import bar from Google Place
// @access  Private (Bar Owner)
router.post('/import-bar', protect, importBar);

// @route   PUT /api/google-maps/sync-bar/:barId
// @desc    Sync bar with Google
// @access  Private (Bar Owner)
router.put('/sync-bar/:barId', protect, syncBarWithGoogle);

module.exports = router;
