const { findNearbyBars, getPlaceDetails } = require('../services/googleMapsService');

// @desc    Test Google API key
// @route   POST /api/google-maps/test-api
// @access  Private (Bar Owner)
const testGoogleApi = async (req, res) => {
  try {
    const { apiKey } = req.body;

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        error: 'Chiave API richiesta'
      });
    }

    // Test API key with a simple request
    const testResponse = await fetch(`https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=45.4642,9.1900&radius=1000&type=bar&key=${apiKey}`);
    
    if (!testResponse.ok) {
      return res.status(400).json({
        success: false,
        error: 'Chiave API non valida'
      });
    }

    res.json({
      success: true,
      message: 'Chiave API valida'
    });
  } catch (error) {
    console.error('❌ TestGoogleApi error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il test della chiave API'
    });
  }
};

// @desc    Import bar from Google Place
// @route   POST /api/google-maps/import-bar
// @access  Private (Bar Owner)
const importBarFromGoogle = async (req, res) => {
  try {
    const { placeId, ownerId } = req.body;

    if (!placeId || !ownerId) {
      return res.status(400).json({
        success: false,
        error: 'Place ID e Owner ID richiesti'
      });
    }

    // Get place details from Google
    const placeDetails = await getPlaceDetails(placeId);

    if (!placeDetails) {
      return res.status(404).json({
        success: false,
        error: 'Luogo non trovato su Google Maps'
      });
    }

    // Map Google data to our bar schema
    const barData = {
      nome: placeDetails.name,
      descrizione: placeDetails.editorial_summary?.overview || `Bar importato da Google Maps: ${placeDetails.name}`,
      proprietario: ownerId,
      indirizzo: {
        via: placeDetails.formatted_address,
        citta: placeDetails.address_components?.find(comp => comp.types.includes('locality'))?.long_name || '',
        cap: placeDetails.address_components?.find(comp => comp.types.includes('postal_code'))?.long_name || '',
        provincia: placeDetails.address_components?.find(comp => comp.types.includes('administrative_area_level_2'))?.short_name || '',
        coordinate: {
          lat: placeDetails.geometry?.location?.lat || 0,
          lng: placeDetails.geometry?.location?.lng || 0
        }
      },
      contatti: {
        telefono: placeDetails.formatted_phone_number || '',
        email: placeDetails.email || '',
        sitoWeb: placeDetails.website || ''
      },
      orari: placeDetails.opening_hours ? mapGoogleHours(placeDetails.opening_hours) : {},
      immagini: placeDetails.photos ? placeDetails.photos.map(photo => ({
        url: `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${photo.photo_reference}&key=${process.env.GOOGLE_MAPS_API_KEY}`,
        alt: placeDetails.name,
        isPrimary: false
      })) : [],
      rating: {
        media: placeDetails.rating || 0,
        totale: placeDetails.user_ratings_total || 0
      },
      isAttivo: true,
      isAperto: placeDetails.opening_hours?.open_now || false,
      isConsegnaDisponibile: true,
      isRitiroDisponibile: true,
      costiConsegna: {
        minimo: 25,
        costo: 3.5,
        tempoStimato: 25
      },
      raggioConsegna: 5,
      commissione: 15,
      statistiche: {
        ordiniTotali: 0,
        fatturatoTotale: 0,
        ordiniOggi: 0,
        fatturatoOggi: 0
      },
      tags: ['importato', 'google'],
      servizi: ['wifi']
    };

    // In a real app, save to database
    // const newBar = await Bar.create(barData);

    res.status(201).json({
      success: true,
      message: 'Bar importato con successo da Google Maps',
      data: barData
    });

  } catch (error) {
    console.error('❌ ImportBarFromGoogle error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante l\'importazione del bar'
    });
  }
};

// @desc    Sync bar with Google (update from Google data)
// @route   PUT /api/google-maps/sync-bar/:barId
// @access  Private (Bar Owner)
const syncBarWithGoogle = async (req, res) => {
  try {
    const { barId } = req.params;
    const { placeId } = req.body;

    if (!placeId) {
      return res.status(400).json({
        success: false,
        error: 'Place ID richiesto'
      });
    }

    // Get updated data from Google
    const placeDetails = await getPlaceDetails(placeId);

    if (!placeDetails) {
      return res.status(404).json({
        success: false,
        error: 'Luogo non trovato su Google Maps'
      });
    }

    // Update bar with new data
    const updateData = {
      nome: placeDetails.name,
      descrizione: placeDetails.editorial_summary?.overview || '',
      indirizzo: {
        via: placeDetails.formatted_address,
        citta: placeDetails.address_components?.find(comp => comp.types.includes('locality'))?.long_name || '',
        cap: placeDetails.address_components?.find(comp => comp.types.includes('postal_code'))?.long_name || '',
        provincia: placeDetails.address_components?.find(comp => comp.types.includes('administrative_area_level_2'))?.short_name || '',
        coordinate: {
          lat: placeDetails.geometry?.location?.lat || 0,
          lng: placeDetails.geometry?.location?.lng || 0
        }
      },
      contatti: {
        telefono: placeDetails.formatted_phone_number || '',
        email: placeDetails.email || '',
        sitoWeb: placeDetails.website || ''
      },
      orari: placeDetails.opening_hours ? mapGoogleHours(placeDetails.opening_hours) : {},
      rating: {
        media: placeDetails.rating || 0,
        totale: placeDetails.user_ratings_total || 0
      },
      isAperto: placeDetails.opening_hours?.open_now || false
    };

    // In a real app, update in database
    // const updatedBar = await Bar.findByIdAndUpdate(barId, updateData, { new: true });

    res.json({
      success: true,
      message: 'Bar sincronizzato con Google Maps',
      data: updateData
    });

  } catch (error) {
    console.error('❌ SyncBarWithGoogle error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante la sincronizzazione'
    });
  }
};

// Helper function to map Google hours to our format
const mapGoogleHours = (openingHours) => {
  const days = ['domenica', 'lunedi', 'martedi', 'mercoledi', 'giovedi', 'venerdi', 'sabato'];
  const hours = {};

  if (openingHours.weekday_text) {
    openingHours.weekday_text.forEach((dayText, index) => {
      const day = days[index];
      const hoursText = dayText.split(': ')[1];
      
      if (hoursText === 'Chiuso') {
        hours[day] = { apertura: '', chiusura: '', chiuso: true };
      } else {
        const [open, close] = hoursText.split('–');
        hours[day] = { 
          apertura: open?.trim() || '', 
          chiusura: close?.trim() || '', 
          chiuso: false 
        };
      }
    });
  }

  return hours;
};

module.exports = {
  testGoogleApi,
  importBarFromGoogle,
  syncBarWithGoogle
};
