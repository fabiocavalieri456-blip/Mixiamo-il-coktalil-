const googleMapsService = require('../services/googleMapsService');
const { validationResult } = require('express-validator');

// @desc    Search nearby bars with Google Maps
// @route   GET /api/google-maps/nearby
// @access  Public
const searchNearbyBars = async (req, res) => {
  try {
    const { lat, lng, radius = 1000, filterOnline = false } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        error: 'Coordinate richieste (lat, lng)'
      });
    }

    let bars;
    
    if (filterOnline === 'true') {
      // Filtra solo bar con presenza online
      bars = await googleMapsService.filterBarsWithOnlinePresence(
        parseFloat(lat), 
        parseFloat(lng), 
        parseInt(radius)
      );
    } else {
      // Tutti i bar nella zona
      bars = await googleMapsService.searchNearbyPlaces(
        parseFloat(lat), 
        parseFloat(lng), 
        parseInt(radius), 
        'bar'
      );
    }

    res.json({
      success: true,
      count: bars.length,
      data: bars,
      filters: {
        coordinate: { lat: parseFloat(lat), lng: parseFloat(lng) },
        radius: parseInt(radius),
        filterOnline: filterOnline === 'true'
      }
    });
  } catch (error) {
    console.error('❌ SearchNearbyBars error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante la ricerca dei bar'
    });
  }
};

// @desc    Get bar details from Google Maps
// @route   GET /api/google-maps/place/:placeId
// @access  Public
const getBarDetails = async (req, res) => {
  try {
    const { placeId } = req.params;

    if (!placeId) {
      return res.status(400).json({
        success: false,
        error: 'Place ID richiesto'
      });
    }

    const barDetails = await googleMapsService.getPlaceDetails(placeId);
    const onlinePresence = await googleMapsService.checkOnlinePresence(placeId);

    res.json({
      success: true,
      data: {
        ...barDetails,
        onlinePresence: onlinePresence.details,
        hasOnlinePresence: onlinePresence.hasOnlinePresence
      }
    });
  } catch (error) {
    console.error('❌ GetBarDetails error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero dei dettagli del bar'
    });
  }
};

// @desc    Check if bar has online presence
// @route   GET /api/google-maps/place/:placeId/online-presence
// @access  Public
const checkOnlinePresence = async (req, res) => {
  try {
    const { placeId } = req.params;

    if (!placeId) {
      return res.status(400).json({
        success: false,
        error: 'Place ID richiesto'
      });
    }

    const onlinePresence = await googleMapsService.checkOnlinePresence(placeId);

    res.json({
      success: true,
      data: {
        placeId,
        hasOnlinePresence: onlinePresence.hasOnlinePresence,
        details: onlinePresence.details
      }
    });
  } catch (error) {
    console.error('❌ CheckOnlinePresence error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante la verifica della presenza online'
    });
  }
};

// @desc    Import bar from Google Maps to our database
// @route   POST /api/google-maps/import-bar
// @access  Private (Bar Owner)
const importBarFromGoogle = async (req, res) => {
  try {
    const { placeId, proprietarioId } = req.body;

    if (!placeId || !proprietarioId) {
      return res.status(400).json({
        success: false,
        error: 'Place ID e Proprietario ID richiesti'
      });
    }

    // Ottieni dettagli completi da Google Maps
    const googleBar = await googleMapsService.getPlaceDetails(placeId);
    const onlinePresence = await googleMapsService.checkOnlinePresence(placeId);

    // Crea il bar nel nostro database
    const barData = {
      nome: googleBar.nome,
      descrizione: `Bar importato da Google Maps - ${googleBar.nome}`,
      proprietario: proprietarioId,
      indirizzo: {
        via: googleBar.indirizzo,
        citta: 'Milano', // Da estrarre dall'indirizzo
        cap: '20100', // Da estrarre dall'indirizzo
        provincia: 'MI', // Da estrarre dall'indirizzo
        coordinate: {
          lat: googleBar.coordinate.lat,
          lng: googleBar.coordinate.lng
        }
      },
      contatti: {
        telefono: googleBar.telefono || '',
        email: '', // Da compilare manualmente
        sitoWeb: googleBar.sitoWeb || ''
      },
      orari: googleBar.orari,
      immagini: googleBar.photos.map(photo => ({
        url: photo.url,
        alt: `${googleBar.nome} - Foto da Google Maps`,
        isPrimary: false
      })),
      rating: {
        media: googleBar.rating,
        totale: googleBar.recensioni.length
      },
      isAttivo: true,
      isAperto: true,
      isConsegnaDisponibile: true,
      isRitiroDisponibile: true,
      costiConsegna: {
        minimo: 25,
        costo: 3.50,
        tempoStimato: 25
      },
      raggioConsegna: 5,
      commissione: 15,
      tags: ['importato', 'google-maps'],
      servizi: ['wifi', 'aria_condizionata']
    };

    // In modalità demo, restituiamo i dati senza salvare
    res.status(201).json({
      success: true,
      message: 'Bar importato con successo da Google Maps',
      data: {
        ...barData,
        googlePlaceId: placeId,
        onlinePresence: onlinePresence.details,
        hasOnlinePresence: onlinePresence.hasOnlinePresence
      }
    });
  } catch (error) {
    console.error('❌ ImportBarFromGoogle error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante l\'importazione del bar'
    });
  }
};

module.exports = {
  searchNearbyBars,
  getBarDetails,
  checkOnlinePresence,
  importBarFromGoogle
};
