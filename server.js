const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./src/routes/auth');
const userRoutes = require('./src/routes/users');
const barRoutes = require('./src/routes/bars');
const cocktailRoutes = require('./src/routes/cocktails');
const orderRoutes = require('./src/routes/orders');
const paymentRoutes = require('./src/routes/payments');
const googleMapsRoutes = require('./src/routes/googleMaps');
const barOwnerRoutes = require('./src/routes/barOwner');

// Import middleware
const errorHandler = require('./src/middleware/errorHandler');

const app = express();

// Connect to MongoDB
mongoose.connect(process.env.DATABASE_URL, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connesso'))
.catch(err => {
  console.error('❌ Errore connessione MongoDB:', err);
  console.log('⚠️  Il server continuerà senza database per ora');
});

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://mixiamoci.vercel.app'] 
    : ['http://localhost:3000'],
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: '🍹 Benvenuto in MIXIAMOCI API!',
    version: '1.0.0',
    status: 'online',
    timestamp: new Date().toISOString()
  });
});

app.get('/api', (req, res) => {
  res.json({ 
    message: '🍹 Benvenuto in MIXIAMOCI API!',
    version: '1.0.0',
    status: 'online',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/bars', barRoutes);
app.use('/api/cocktails', cocktailRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/google-maps', googleMapsRoutes);
app.use('/api/bars', barOwnerRoutes);
app.use('/api/cocktails', barOwnerRoutes);
app.use('/api/orders', barOwnerRoutes);

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route non trovata',
    path: req.originalUrl 
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server MIXIAMOCI running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log(`📊 API: http://localhost:${PORT}/api`);
});

