require('dotenv').config({ path: './.env' });
const mongoose = require('mongoose');

// Define User schema
const UserSchema = new mongoose.Schema({
  nome: String,
  cognome: String,
  email: String,
  password: String,
  role: String,
  telefono: String,
  dataNascita: Date,
  indirizzo: {
    via: String,
    citta: String,
    cap: String,
    provincia: String
  },
  partitaIva: String,
  isEmailVerified: Boolean,
  isPhoneVerified: Boolean,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);

const countUsers = async () => {
  console.log('🔄 Connessione a MongoDB Atlas...');
  try {
    await mongoose.connect(process.env.DATABASE_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connessione a MongoDB Atlas riuscita!');
    console.log(`📊 Database: ${mongoose.connection.name}`);

    // Count total users
    const totalUsers = await User.countDocuments();
    console.log(`👥 Totale utenti nel database: ${totalUsers}`);

    // Count users by role
    const clienti = await User.countDocuments({ role: 'cliente' });
    const barOwners = await User.countDocuments({ role: 'bar_owner' });
    console.log(`🛒 Clienti: ${clienti}`);
    console.log(`🍹 Bar Owners: ${barOwners}`);

    // Get all emails
    const users = await User.find({}, 'email nome cognome role createdAt');
    console.log('\n📧 Lista Email:');
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} (${user.nome} ${user.cognome}) - ${user.role} - ${user.createdAt.toLocaleDateString()}`);
    });

    // Count unique emails
    const uniqueEmails = await User.distinct('email');
    console.log(`\n📊 Email uniche: ${uniqueEmails.length}`);

  } catch (err) {
    console.error('❌ Errore:', err.message);
  } finally {
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
      console.log('🔌 Connessione chiusa');
    }
  }
};

countUsers();
