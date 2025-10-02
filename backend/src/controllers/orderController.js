const Order = require('../models/Order');
const Cocktail = require('../models/Cocktail');
const Bar = require('../models/Bar');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Dati non validi',
        details: errors.array()
      });
    }

    const { 
      bar, 
      items, 
      indirizzoConsegna, 
      tipoConsegna, 
      orarioConsegna, 
      pagamento,
      note 
    } = req.body;

    // Verifica che il bar esista e sia attivo
    const barData = await Bar.findById(bar);
    if (!barData || !barData.isAttivo) {
      return res.status(404).json({
        success: false,
        error: 'Bar non trovato o non attivo'
      });
    }

    // Verifica disponibilità cocktail e calcola totali
    let subtotale = 0;
    const orderItems = [];

    for (const item of items) {
      const cocktail = await Cocktail.findById(item.cocktail);
      if (!cocktail) {
        return res.status(404).json({
          success: false,
          error: `Cocktail ${item.cocktail} non trovato`
        });
      }

      if (!cocktail.disponibilita.isDisponibile) {
        return res.status(400).json({
          success: false,
          error: `Cocktail ${cocktail.nome} non disponibile`
        });
      }

      const itemTotal = cocktail.prezzo * item.quantita;
      subtotale += itemTotal;

      orderItems.push({
        cocktail: cocktail._id,
        nome: cocktail.nome,
        prezzo: cocktail.prezzo,
        quantita: item.quantita,
        totale: itemTotal,
        immagine: cocktail.immagine.url
      });
    }

    // Calcola costi aggiuntivi
    const costoConsegna = tipoConsegna === 'consegna' ? barData.costiConsegna.costo : 0;
    const totale = subtotale + costoConsegna;

    // Crea l'ordine
    const orderData = {
      cliente: req.user.id,
      bar: bar._id,
      items: orderItems,
      indirizzoConsegna,
      tipoConsegna,
      orarioConsegna: new Date(orarioConsegna),
      pagamento: {
        metodo: pagamento.metodo,
        totale,
        stato: 'pending'
      },
      note: note || '',
      stato: 'pending',
      subtotale,
      costoConsegna,
      totale
    };

    const order = await Order.create(orderData);

    // Aggiorna statistiche bar
    await Bar.findByIdAndUpdate(bar, {
      $inc: {
        'statistiche.ordiniTotali': 1,
        'statistiche.ordiniOggi': 1,
        'statistiche.fatturatoTotale': totale,
        'statistiche.fatturatoOggi': totale
      }
    });

    // Aggiorna statistiche cocktail
    for (const item of orderItems) {
      await Cocktail.findByIdAndUpdate(item.cocktail, {
        $inc: {
          'statistiche.ordiniTotali': item.quantita,
          'statistiche.venditeOggi': item.quantita,
          'statistiche.venditeSettimana': item.quantita,
          'statistiche.venditeMese': item.quantita
        }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Ordine creato con successo',
      data: order
    });
  } catch (error) {
    console.error('❌ CreateOrder error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante la creazione dell\'ordine'
    });
  }
};

// @desc    Get user orders
// @route   GET /api/orders
// @access  Private
const getUserOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, stato } = req.query;
    
    let query = { cliente: req.user.id };
    if (stato) {
      query.stato = stato;
    }

    const orders = await Order.find(query)
      .populate('bar', 'nome indirizzo contatti')
      .populate('cliente', 'nome cognome email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      count: orders.length,
      total,
      data: orders
    });
  } catch (error) {
    console.error('❌ GetUserOrders error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero degli ordini'
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('bar', 'nome indirizzo contatti orari')
      .populate('cliente', 'nome cognome email telefono');

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Ordine non trovato'
      });
    }

    // Verifica che l'utente sia il proprietario dell'ordine o del bar
    if (order.cliente._id.toString() !== req.user.id && 
        order.bar.proprietario.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Non autorizzato a visualizzare questo ordine'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('❌ GetOrder error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero dell\'ordine'
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Bar Owner)
const updateOrderStatus = async (req, res) => {
  try {
    const { stato } = req.body;
    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];

    if (!validStatuses.includes(stato)) {
      return res.status(400).json({
        success: false,
        error: 'Stato non valido'
      });
    }

    const order = await Order.findById(req.params.id).populate('bar');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Ordine non trovato'
      });
    }

    // Verifica che l'utente sia proprietario del bar
    if (order.bar.proprietario.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Non autorizzato a modificare questo ordine'
      });
    }

    order.stato = stato;
    order.aggiornamentiStato.push({
      stato,
      timestamp: new Date(),
      note: req.body.note || ''
    });

    await order.save();

    res.json({
      success: true,
      message: 'Stato ordine aggiornato',
      data: order
    });
  } catch (error) {
    console.error('❌ UpdateOrderStatus error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante l\'aggiornamento dello stato'
    });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Ordine non trovato'
      });
    }

    // Verifica che l'utente sia il proprietario dell'ordine
    if (order.cliente.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Non autorizzato a cancellare questo ordine'
      });
    }

    // Verifica che l'ordine possa essere cancellato
    if (['delivered', 'cancelled'].includes(order.stato)) {
      return res.status(400).json({
        success: false,
        error: 'Ordine non può essere cancellato'
      });
    }

    order.stato = 'cancelled';
    order.aggiornamentiStato.push({
      stato: 'cancelled',
      timestamp: new Date(),
      note: req.body.motivo || 'Cancellato dal cliente'
    });

    await order.save();

    res.json({
      success: true,
      message: 'Ordine cancellato',
      data: order
    });
  } catch (error) {
    console.error('❌ CancelOrder error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante la cancellazione dell\'ordine'
    });
  }
};

// @desc    Get bar orders
// @route   GET /api/orders/bar/:barId
// @access  Private (Bar Owner)
const getBarOrders = async (req, res) => {
  try {
    const { barId } = req.params;
    const { page = 1, limit = 10, stato } = req.query;

    // Verifica che l'utente sia proprietario del bar
    const bar = await Bar.findById(barId);
    if (!bar || bar.proprietario.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Non autorizzato a visualizzare gli ordini di questo bar'
      });
    }

    let query = { bar: barId };
    if (stato) {
      query.stato = stato;
    }

    const orders = await Order.find(query)
      .populate('cliente', 'nome cognome email telefono')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      count: orders.length,
      total,
      data: orders
    });
  } catch (error) {
    console.error('❌ GetBarOrders error:', error);
    res.status(500).json({
      success: false,
      error: 'Errore durante il recupero degli ordini del bar'
    });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder,
  getBarOrders
};
