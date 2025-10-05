const axios = require('axios');

class GoogleMapsService {
  constructor() {
    this.apiKey = process.env.GOOGLE_MAPS_API_KEY;
    this.baseUrl = 'https://maps.googleapis.com/maps/api';
  }

  // Cerca bar e ristoranti in una zona specifica
  async searchNearbyPlaces(lat, lng, radius = 1000, type = 'bar') {
    try {
      const response = await axios.get(`${this.baseUrl}/place/nearbysearch/json`, {
        params: {
          location: `${lat},${lng}`,
          radius: radius,
          type: type,
          key: this.apiKey
        }
      });

      return response.data.results.map(place => ({
        googlePlaceId: place.place_id,
        nome: place.name,
        indirizzo: place.vicinity,
        coordinate: {
          lat: place.geometry.location.lat,
          lng: place.geometry.location.lng
        },
        rating: place.rating || 0,
        priceLevel: place.price_level || 0,
        isOpen: place.opening_hours?.open_now || false,
        types: place.types,
        photos: place.photos?.map(photo => ({
          reference: photo.photo_reference,
          url: `${this.baseUrl}/place/photo?maxwidth=400&photoreference=${photo.photo_reference}&key=${this.apiKey}`
        })) || []
      }));
    } catch (error) {
      console.error('❌ Google Maps API error:', error);
      throw new Error('Errore durante la ricerca su Google Maps');
    }
  }

  // Ottieni dettagli completi di un luogo
  async getPlaceDetails(placeId) {
    try {
      const response = await axios.get(`${this.baseUrl}/place/details/json`, {
        params: {
          place_id: placeId,
          fields: 'name,formatted_address,formatted_phone_number,website,opening_hours,rating,reviews,photos',
          key: this.apiKey
        }
      });

      const place = response.data.result;
      return {
        googlePlaceId: placeId,
        nome: place.name,
        indirizzo: place.formatted_address,
        telefono: place.formatted_phone_number,
        sitoWeb: place.website,
        orari: this.parseOpeningHours(place.opening_hours),
        rating: place.rating || 0,
        recensioni: place.reviews?.map(review => ({
          autore: review.author_name,
          rating: review.rating,
          testo: review.text,
          data: new Date(review.time * 1000)
        })) || [],
        photos: place.photos?.map(photo => ({
          reference: photo.photo_reference,
          url: `${this.baseUrl}/place/photo?maxwidth=800&photoreference=${photo.photo_reference}&key=${this.apiKey}`
        })) || []
      };
    } catch (error) {
      console.error('❌ Google Maps Details error:', error);
      throw new Error('Errore durante il recupero dei dettagli');
    }
  }

  // Verifica se un bar ha già un'attività online
  async checkOnlinePresence(placeId) {
    try {
      const details = await this.getPlaceDetails(placeId);
      
      // Criteri per determinare se ha presenza online
      const hasWebsite = !!details.sitoWeb;
      const hasPhone = !!details.telefono;
      const hasReviews = details.recensioni.length > 0;
      const hasPhotos = details.photos.length > 0;
      
      return {
        hasOnlinePresence: hasWebsite || hasPhone || hasReviews || hasPhotos,
        details: {
          hasWebsite,
          hasPhone,
          hasReviews,
          hasPhotos,
          reviewCount: details.recensioni.length
        }
      };
    } catch (error) {
      console.error('❌ Check online presence error:', error);
      return { hasOnlinePresence: false, details: {} };
    }
  }

  // Filtra bar con presenza online
  async filterBarsWithOnlinePresence(lat, lng, radius = 1000) {
    try {
      const nearbyBars = await this.searchNearbyPlaces(lat, lng, radius, 'bar');
      const barsWithOnlinePresence = [];

      for (const bar of nearbyBars) {
        const onlinePresence = await this.checkOnlinePresence(bar.googlePlaceId);
        if (onlinePresence.hasOnlinePresence) {
          barsWithOnlinePresence.push({
            ...bar,
            onlinePresence: onlinePresence.details
          });
        }
      }

      return barsWithOnlinePresence;
    } catch (error) {
      console.error('❌ Filter bars error:', error);
      throw new Error('Errore durante il filtraggio dei bar');
    }
  }

  // Converte gli orari di apertura di Google in formato nostro
  parseOpeningHours(openingHours) {
    if (!openingHours || !openingHours.weekday_text) {
      return {};
    }

    const days = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
    const orari = {};

    openingHours.weekday_text.forEach((dayText, index) => {
      const dayName = days[index];
      const timeMatch = dayText.match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);
      
      if (timeMatch) {
        orari[dayName] = {
          apertura: timeMatch[1],
          chiusura: timeMatch[2],
          chiuso: false
        };
      } else if (dayText.includes('Chiuso')) {
        orari[dayName] = {
          chiuso: true
        };
      }
    });

    return orari;
  }

  // Calcola distanza tra due punti
  calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Raggio della Terra in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }
}

module.exports = new GoogleMapsService();
