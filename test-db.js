const mongoose = require('mongoose');
require('dotenv').config();

async function testConnection() {
  try {
    console.log('🔄 Tentativo di connessione a MongoDB Atlas...');
    
    await mongoose.connect(process.env.DATABASE_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connessione a MongoDB Atlas riuscita!');
    console.log('📊 Database:', mongoose.connection.db.databaseName);
    console.log('🌐 Host:', mongoose.connection.host);
    
    // Test di scrittura
    const testCollection = mongoose.connection.db.collection('test');
    await testCollection.insertOne({ 
      message: 'Test connessione MIXIAMOCI', 
      timestamp: new Date() 
    });
    console.log('✅ Test di scrittura riuscito!');
    
    // Test di lettura
    const result = await testCollection.findOne({ message: 'Test connessione MIXIAMOCI' });
    console.log('✅ Test di lettura riuscito!', result);
    
    // Pulizia
    await testCollection.deleteOne({ message: 'Test connessione MIXIAMOCI' });
    console.log('🧹 Test completato e pulito!');
    
  } catch (error) {
    console.error('❌ Errore di connessione:', error.message);
    console.log('\n🔧 Controlla:');
    console.log('1. Il file .env esiste e contiene DATABASE_URL');
    console.log('2. La connection string è corretta');
    console.log('3. L\'IP è whitelistato su MongoDB Atlas');
    console.log('4. Le credenziali sono corrette');
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Connessione chiusa');
    process.exit(0);
  }
}

testConnection();
