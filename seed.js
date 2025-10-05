const mongoose = require('mongoose');
const dotenv = require('dotenv');
const seedData = require('./src/utils/seedData');

// Load environment variables
dotenv.config();

const seedDatabase = async () => {
  try {
    console.log('🌱 Avvio seed del database...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.DATABASE_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connesso a MongoDB');
    
    // Seed data
    await seedData();
    
    console.log('🎉 Seed completato con successo!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Errore durante il seed:', error);
    process.exit(1);
  }
};

// Run seed
seedDatabase();
