const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

// Configuration manuelle des variables d'environnement
process.env.JWT_SECRET = 'mon_super_secret_ultra_securise_changez_moi_123456789';
process.env.ANTHROPIC_API_KEY = 'sk-ant-votre-cle-ici';
process.env.PORT = '5000';
process.env.FRONTEND_URL = 'http://localhost:3000';

// Chargement des variables d'environnement
dotenv.config();

// Import des routes
const authRoutes = require('./routes/auth');
const aiRoutes = require('./routes/ai');
const cloudRoutes = require('./routes/cloud');
const converterRoutes = require('./routes/converter');
const unoRoutes = require('./routes/uno');

// Initialisation de l'application
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Dossier statique pour les uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connexion à MongoDB
mongoose.connect('mongodb+srv://lynx569741:Anto_276@cluster0.ijyz4rw.mongodb.net/totospace?retryWrites=true&w=majority')

.then(() => console.log('✅ Connecté à MongoDB'))
.catch(err => console.error('❌ Erreur MongoDB:', err));

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/cloud', cloudRoutes);
app.use('/api/converter', converterRoutes);
app.use('/api/uno', unoRoutes);

// Route de test
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Toto Space Backend is running!',
    timestamp: new Date().toISOString()
  });
});

// Gestion WebSocket pour UNO multijoueur
const unoGames = new Map();
const unoSocket = require('./sockets/unoSocket');
unoSocket(io, unoGames);

// Gestion des erreurs
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Une erreur est survenue', 
    message: err.message 
  });
});

// Démarrage du serveur
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Serveur Toto Space démarré sur le port ${PORT}`);
  console.log(`📡 WebSocket activé pour UNO multijoueur`);
  console.log(`🌍 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
});

module.exports = { app, io };
