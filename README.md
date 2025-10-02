# 🍹 MIXIAMOCI - Cocktail Delivery Platform

Una piattaforma innovativa per il delivery di cocktail di qualità professionale, che connette clienti e bar in tutta Italia.

## 🚀 Caratteristiche Principali

- **Per Clienti**: Ordina cocktail di qualità direttamente a casa
- **Per Bar**: Gestisci ordini e amplia il tuo business
- **Sistema di Pagamento**: Integrazione con Stripe
- **Mappe**: Integrazione con Google Maps per localizzazione
- **Dashboard**: Gestione completa per bar owner

## 🛠️ Stack Tecnologico

### Backend
- **Node.js** + **Express.js**
- **MongoDB** con **Mongoose**
- **JWT** per autenticazione
- **Stripe** per pagamenti
- **Google Maps API** per geolocalizzazione

### Frontend
- **Next.js 15** (App Router)
- **React 18** + **TypeScript**
- **Tailwind CSS** per styling
- **Axios** per API calls

## 📦 Installazione

### Prerequisiti
- Node.js (v18+)
- MongoDB
- Git

### Setup Locale

1. **Clona il repository**
```bash
git clone https://github.com/carosello75/-MIXIAMOCI.git
cd MIXIAMOCI
```

2. **Installa le dipendenze del backend**
```bash
cd backend
npm install
```

3. **Installa le dipendenze del frontend**
```bash
cd ../frontend
npm install
```

4. **Configura le variabili d'ambiente**
```bash
# Backend
cp backend/.env.example backend/.env
# Modifica backend/.env con le tue credenziali

# Frontend
cp frontend/.env.local.example frontend/.env.local
# Modifica frontend/.env.local con le tue credenziali
```

5. **Avvia il database MongoDB**
```bash
# Su macOS con Homebrew
brew services start mongodb-community

# Su Ubuntu/Debian
sudo systemctl start mongod
```

6. **Avvia i server**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## 🌐 Accesso

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Documentazione API**: http://localhost:5000/api

## 👥 Account Demo

### Cliente
- **Email**: fabio.cavalieri@libero.it
- **Password**: Password123

### Bar Owner
- **Email**: jumbomalboro@gmail.com
- **Password**: Password123

## 📱 Funzionalità

### Per Clienti
- ✅ Registrazione e Login
- ✅ Esplorazione bar e cocktail
- ✅ Carrello e checkout
- ✅ Tracking ordini
- ✅ Sistema di recensioni

### Per Bar Owner
- ✅ Dashboard completa
- ✅ Gestione menu cocktail
- ✅ Gestione ordini
- ✅ Statistiche vendite
- ✅ Integrazione Google Maps

## 🔧 Configurazione Database

### MongoDB Locale
```bash
# Avvia MongoDB
brew services start mongodb-community

# Connetti al database
mongosh
```

### MongoDB Atlas (Cloud)
1. Crea account su [MongoDB Atlas](https://cloud.mongodb.com)
2. Crea un cluster gratuito
3. Ottieni la connection string
4. Aggiorna `DATABASE_URL` nel file `.env`

## 🚀 Deploy

### Railway (Raccomandato)
1. Crea account su [Railway](https://railway.app)
2. Connetti il repository GitHub
3. Configura le variabili d'ambiente
4. Deploy automatico

### Vercel (Frontend)
1. Crea account su [Vercel](https://vercel.com)
2. Connetti il repository
3. Deploy automatico del frontend

## 📊 API Endpoints

### Autenticazione
- `POST /api/auth/register` - Registrazione
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Profilo utente

### Bar
- `GET /api/bars` - Lista bar
- `GET /api/bars/:id` - Dettagli bar
- `POST /api/bars` - Crea bar (Bar Owner)

### Cocktail
- `GET /api/cocktails` - Lista cocktail
- `GET /api/cocktails/:id` - Dettagli cocktail
- `POST /api/cocktails` - Crea cocktail (Bar Owner)

## 🤝 Contribuire

1. Fork del progetto
2. Crea un branch per la feature (`git checkout -b feature/AmazingFeature`)
3. Commit delle modifiche (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Apri una Pull Request

## 📄 Licenza

Questo progetto è sotto licenza MIT. Vedi il file `LICENSE` per maggiori dettagli.

## 📞 Supporto

Per supporto o domande:
- **Email**: support@mixiamoci.it
- **GitHub Issues**: [Crea una issue](https://github.com/carosello75/-MIXIAMOCI/issues)

## 🎯 Roadmap

- [ ] App mobile (React Native)
- [ ] Sistema di notifiche push
- [ ] Integrazione con più provider di pagamento
- [ ] Sistema di loyalty program
- [ ] Analytics avanzate per bar owner

---

**Sviluppato con ❤️ per rivoluzionare il delivery di cocktail in Italia**