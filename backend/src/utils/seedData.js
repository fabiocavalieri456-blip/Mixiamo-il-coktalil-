const mongoose = require('mongoose');
const User = require('../models/User');
const Bar = require('../models/Bar');
const Cocktail = require('../models/Cocktail');

const seedData = async () => {
  try {
    console.log('🌱 Inizializzazione dati di test...');
    
    // Pulisci il database
    await User.deleteMany({});
    await Bar.deleteMany({});
    await Cocktail.deleteMany({});
    
    // Crea utenti di test
    const cliente = await User.create({
      nome: 'Mario',
      cognome: 'Rossi',
      email: 'mario.rossi@email.com',
      password: 'password123',
      telefono: '+39 333 123 4567',
      dataNascita: new Date('1990-05-15'),
      indirizzo: {
        via: 'Via Roma 123',
        citta: 'Milano',
        cap: '20100',
        provincia: 'MI',
        coordinate: { lat: 45.4642, lng: 9.1900 }
      },
      role: 'cliente'
    });
    
    const barOwner = await User.create({
      nome: 'Giuseppe',
      cognome: 'Verdi',
      email: 'giuseppe.verdi@bar.com',
      password: 'password123',
      telefono: '+39 333 987 6543',
      dataNascita: new Date('1985-03-20'),
      indirizzo: {
        via: 'Via Brera 45',
        citta: 'Milano',
        cap: '20121',
        provincia: 'MI',
        coordinate: { lat: 45.4719, lng: 9.1881 }
      },
      role: 'bar_owner',
      partitaIva: '12345678901'
    });
    
    // Crea bar di test
    const bar1 = await Bar.create({
      nome: 'Bar Brera',
      descrizione: 'Bar storico nel cuore di Brera, specializzato in cocktail classici e signature drinks',
      proprietario: barOwner._id,
      indirizzo: {
        via: 'Via Brera 45',
        citta: 'Milano',
        cap: '20121',
        provincia: 'MI',
        coordinate: { lat: 45.4719, lng: 9.1881 }
      },
      contatti: {
        telefono: '+39 02 123 4567',
        email: 'info@barbrera.com',
        sitoWeb: 'https://barbrera.com'
      },
      orari: {
        lunedi: { apertura: '18:00', chiusura: '02:00', chiuso: false },
        martedi: { apertura: '18:00', chiusura: '02:00', chiuso: false },
        mercoledi: { apertura: '18:00', chiusura: '02:00', chiuso: false },
        giovedi: { apertura: '18:00', chiusura: '02:00', chiuso: false },
        venerdi: { apertura: '18:00', chiusura: '03:00', chiuso: false },
        sabato: { apertura: '18:00', chiusura: '03:00', chiuso: false },
        domenica: { apertura: '18:00', chiusura: '01:00', chiuso: false }
      },
      immagini: [{
        url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800',
        alt: 'Bar Brera interno',
        isPrimary: true
      }],
      rating: { media: 4.5, totale: 127 },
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
      tags: ['cocktail', 'aperitivo', 'storico', 'moderno'],
      servizi: ['wifi', 'terrazza', 'aria_condizionata', 'accessibilita']
    });
    
    const bar2 = await Bar.create({
      nome: 'Rooftop Milano',
      descrizione: 'Terrazza panoramica con vista sulla città, cocktail tropicali e atmosfera esclusiva',
      proprietario: barOwner._id,
      indirizzo: {
        via: 'Via Montenapoleone 1',
        citta: 'Milano',
        cap: '20121',
        provincia: 'MI',
        coordinate: { lat: 45.4694, lng: 9.1950 }
      },
      contatti: {
        telefono: '+39 02 987 6543',
        email: 'info@rooftopmilano.com',
        sitoWeb: 'https://rooftopmilano.com'
      },
      orari: {
        lunedi: { apertura: '19:00', chiusura: '01:00', chiuso: false },
        martedi: { apertura: '19:00', chiusura: '01:00', chiuso: false },
        mercoledi: { apertura: '19:00', chiusura: '01:00', chiuso: false },
        giovedi: { apertura: '19:00', chiusura: '02:00', chiuso: false },
        venerdi: { apertura: '19:00', chiusura: '03:00', chiuso: false },
        sabato: { apertura: '19:00', chiusura: '03:00', chiuso: false },
        domenica: { apertura: '19:00', chiusura: '01:00', chiuso: false }
      },
      immagini: [{
        url: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800',
        alt: 'Rooftop Milano vista',
        isPrimary: true
      }],
      rating: { media: 4.8, totale: 89 },
      isAttivo: true,
      isAperto: true,
      isConsegnaDisponibile: true,
      isRitiroDisponibile: true,
      costiConsegna: {
        minimo: 30,
        costo: 4.00,
        tempoStimato: 30
      },
      raggioConsegna: 8,
      commissione: 18,
      tags: ['rooftop', 'cocktail', 'vista', 'esclusivo'],
      servizi: ['terrazza', 'vista', 'aria_condizionata', 'accessibilita']
    });
    
    // Aggiorna il proprietario con il riferimento al bar
    await User.findByIdAndUpdate(barOwner._id, { bar: bar1._id });
    
    // Crea cocktail di test
    const cocktail1 = await Cocktail.create({
      nome: 'Negroni Classico',
      descrizione: 'Il cocktail italiano per eccellenza, perfetto equilibrio tra amaro e dolce',
      bar: bar1._id,
      categoria: 'classico',
      prezzo: 12.00,
      immagine: {
        url: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400',
        alt: 'Negroni Classico'
      },
      ingredienti: [
        { nome: 'Gin', quantita: '30', unita: 'ml', isAlcolico: true },
        { nome: 'Campari', quantita: '30', unita: 'ml', isAlcolico: true },
        { nome: 'Vermouth Rosso', quantita: '30', unita: 'ml', isAlcolico: true },
        { nome: 'Scorza d\'arancia', quantita: '1', unita: 'pezzo', isAlcolico: false }
      ],
      preparazione: 'Mescolare tutti gli ingredienti con ghiaccio, filtrare in bicchiere con ghiaccio, guarnire con scorza d\'arancia',
      allergeni: [],
      valoriNutrizionali: {
        calorie: 180,
        alcol: 24,
        zuccheri: 8
      },
      disponibilita: {
        isDisponibile: true,
        scorte: -1,
        orariDisponibilita: { inizio: '18:00', fine: '02:00' }
      },
      rating: { media: 4.7, totale: 45 },
      tags: ['classico', 'amaro', 'italiano', 'vintage'],
      difficolta: 'facile',
      tempoPreparazione: 3,
      isSignature: true,
      statistiche: {
        ordiniTotali: 156,
        venditeOggi: 8,
        venditeSettimana: 45,
        venditeMese: 156
      }
    });
    
    const cocktail2 = await Cocktail.create({
      nome: 'Mojito Tropicale',
      descrizione: 'Mojito rivisitato con frutti tropicali, fresco e dissetante',
      bar: bar1._id,
      categoria: 'tropicale',
      prezzo: 14.00,
      immagine: {
        url: 'https://images.unsplash.com/photo-1544148103-0773bf10d330?w=400',
        alt: 'Mojito Tropicale'
      },
      ingredienti: [
        { nome: 'Rum Bianco', quantita: '50', unita: 'ml', isAlcolico: true },
        { nome: 'Succo di lime', quantita: '20', unita: 'ml', isAlcolico: false },
        { nome: 'Menta fresca', quantita: '8', unita: 'foglie', isAlcolico: false },
        { nome: 'Zucchero di canna', quantita: '15', unita: 'ml', isAlcolico: false },
        { nome: 'Soda water', quantita: '100', unita: 'ml', isAlcolico: false },
        { nome: 'Mango', quantita: '50', unita: 'g', isAlcolico: false }
      ],
      preparazione: 'Schiacciare menta e mango nel bicchiere, aggiungere rum, lime e zucchero, mescolare, riempire con ghiaccio e soda water',
      allergeni: [],
      valoriNutrizionali: {
        calorie: 220,
        alcol: 18,
        zuccheri: 15
      },
      disponibilita: {
        isDisponibile: true,
        scorte: -1,
        orariDisponibilita: { inizio: '18:00', fine: '02:00' }
      },
      rating: { media: 4.5, totale: 32 },
      tags: ['tropicale', 'fresco', 'fruttato', 'estivo'],
      difficolta: 'medio',
      tempoPreparazione: 5,
      isSignature: false,
      statistiche: {
        ordiniTotali: 89,
        venditeOggi: 5,
        venditeSettimana: 28,
        venditeMese: 89
      }
    });
    
    const cocktail3 = await Cocktail.create({
      nome: 'Sunset Milano',
      descrizione: 'Cocktail signature del rooftop, ispirato ai tramonti milanesi',
      bar: bar2._id,
      categoria: 'signature',
      prezzo: 18.00,
      immagine: {
        url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
        alt: 'Sunset Milano'
      },
      ingredienti: [
        { nome: 'Vodka Premium', quantita: '40', unita: 'ml', isAlcolico: true },
        { nome: 'Aperol', quantita: '20', unita: 'ml', isAlcolico: true },
        { nome: 'Succo di pompelmo', quantita: '60', unita: 'ml', isAlcolico: false },
        { nome: 'Sciroppo di agave', quantita: '15', unita: 'ml', isAlcolico: false },
        { nome: 'Succo di lime', quantita: '15', unita: 'ml', isAlcolico: false },
        { nome: 'Angostura', quantita: '2', unita: 'dash', isAlcolico: true }
      ],
      preparazione: 'Shakerare tutti gli ingredienti con ghiaccio, filtrare in bicchiere highball con ghiaccio, guarnire con fetta di pompelmo',
      allergeni: [],
      valoriNutrizionali: {
        calorie: 195,
        alcol: 22,
        zuccheri: 12
      },
      disponibilita: {
        isDisponibile: true,
        scorte: -1,
        orariDisponibilita: { inizio: '19:00', fine: '02:00' }
      },
      rating: { media: 4.9, totale: 67 },
      tags: ['signature', 'moderno', 'instagram', 'esclusivo'],
      difficolta: 'medio',
      tempoPreparazione: 4,
      isSignature: true,
      statistiche: {
        ordiniTotali: 234,
        venditeOggi: 12,
        venditeSettimana: 67,
        venditeMese: 234
      }
    });
    
    console.log('✅ Dati di test creati con successo!');
    console.log(`👤 Utenti creati: 2`);
    console.log(`🏪 Bar creati: 2`);
    console.log(`🍹 Cocktail creati: 3`);
    
    return {
      users: [cliente, barOwner],
      bars: [bar1, bar2],
      cocktails: [cocktail1, cocktail2, cocktail3]
    };
    
  } catch (error) {
    console.error('❌ Errore durante la creazione dei dati di test:', error);
    throw error;
  }
};

module.exports = seedData;
