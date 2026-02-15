# 🚀 Toto Space - Plateforme Multifonctionnelle Complète

Plateforme web full-stack moderne intégrant Intelligence Artificielle, Cloud Storage, Convertisseur de fichiers et jeu UNO multijoueur.

## ✨ Fonctionnalités

### 🤖 Intelligence Artificielle (Powered by Claude)
- **Chat conversationnel** : Interface type ChatGPT avec historique
- **Génération d'images** : Amélioration de prompts via Claude
- **Analyse de documents** : Upload et analyse de PDFs, images, documents
- **Assistant de code** : Aide à la programmation, debugging, explications

### ☁️ Cloud Storage
- **Stockage de fichiers** : Upload/download illimité (limite configurable)
- **Galerie photos** : Visualisation avec miniatures
- **Partage de fichiers** : Génération de liens de partage sécurisés
- **Synchronisation** : Accès depuis n'importe quel appareil
- **Gestion par catégories** : Images, vidéos, audio, documents

### 🔄 Convertisseur
- **Images** : JPG, PNG, WebP, AVIF, TIFF
- **Documents** : PDF, DOCX, TXT, HTML
- **Audio** : MP3, WAV, OGG, FLAC (nécessite ffmpeg)
- **Vidéo** : MP4, AVI, WebM (nécessite ffmpeg)
- Redimensionnement et optimisation

### 🎮 UNO Multijoueur
- **Temps réel** : WebSocket pour jeu instantané
- **Salles privées** : Codes de parties uniques
- **Chat intégré** : Communication entre joueurs
- **Classement** : Statistiques et leaderboard
- Jusqu'à 4 joueurs par partie

## 🛠️ Technologies

### Backend
- **Node.js** + **Express** : Serveur API REST
- **MongoDB** : Base de données NoSQL
- **Socket.io** : WebSocket pour temps réel
- **JWT** : Authentification sécurisée
- **Anthropic SDK** : Intégration Claude AI
- **Multer** : Upload de fichiers
- **Sharp** : Traitement d'images
- **PDF-lib** : Manipulation PDFs

### Frontend
- **React 18** : Interface utilisateur
- **Axios** : Requêtes HTTP
- **Socket.io-client** : WebSocket client
- **i18next** : Internationalisation (FR/EN)
- **Lucide React** : Icônes modernes
- **Framer Motion** : Animations fluides
- Dark/Light mode intégré

## 📦 Installation

### Prérequis
- Node.js 18+ 
- MongoDB 6+
- NPM ou Yarn
- Clé API Anthropic (https://console.anthropic.com/)

### 1. Installation Backend

```bash
cd backend
npm install

# Copier et configurer les variables d'environnement
cp .env.example .env
nano .env
```

**Configuration `.env` :**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/totospace
JWT_SECRET=VOTRE_SECRET_ULTRA_SECURISE_ICI
ANTHROPIC_API_KEY=sk-ant-api03-VOTRE_CLE_API
FRONTEND_URL=http://localhost:3000
```

### 2. Installation Frontend

```bash
cd frontend
npm install

# (Optionnel) Configuration de l'URL API
# Créer un fichier .env
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env
echo "REACT_APP_SOCKET_URL=http://localhost:5000" >> .env
```

### 3. Démarrage MongoDB

```bash
# Linux/Mac
sudo systemctl start mongod

# Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# MongoDB Atlas (Cloud)
# Utilisez l'URI fourni dans votre .env
```

## 🚀 Lancement

### Développement

**Terminal 1 - Backend :**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend :**
```bash
cd frontend
npm start
```

L'application sera accessible sur **http://localhost:3000**

### Production

**Backend :**
```bash
cd backend
npm start
```

**Frontend :**
```bash
cd frontend
npm run build
# Servir le dossier build/ avec nginx ou autre serveur web
```

## 📁 Structure du Projet

```
toto-space/
├── backend/
│   ├── models/          # Schémas MongoDB
│   │   ├── User.js
│   │   ├── File.js
│   │   └── Conversation.js
│   ├── routes/          # Routes API
│   │   ├── auth.js      # Authentification
│   │   ├── ai.js        # Intelligence Artificielle
│   │   ├── cloud.js     # Cloud Storage
│   │   ├── converter.js # Convertisseur
│   │   └── uno.js       # UNO
│   ├── middleware/      # Middleware
│   │   └── auth.js      # Vérification JWT
│   ├── sockets/         # WebSocket
│   │   └── unoSocket.js # Logique UNO temps réel
│   ├── uploads/         # Fichiers uploadés
│   ├── server.js        # Point d'entrée
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── index.js     # Application React complète
│   │   └── index.css    # Styles globaux
│   └── package.json
└── README.md
```

## 🔐 Sécurité

- **Authentification JWT** : Tokens sécurisés avec expiration
- **Hashage bcrypt** : Mots de passe hashés (10 rounds)
- **CORS configuré** : Seulement les origines autorisées
- **Validation des entrées** : Protection contre injections
- **Rate limiting** : Protection contre abus (à implémenter en production)
- **Uploads sécurisés** : Validation type MIME et taille

## 🌍 Internationalisation

L'application supporte :
- 🇫🇷 Français (par défaut)
- 🇬🇧 Anglais

Switch dans l'interface utilisateur en haut à droite.

## 🎨 Thèmes

- **Dark Mode** : Thème sombre moderne (par défaut)
- **Light Mode** : Thème clair élégant

Toggle dans la navbar.

## 📊 API Endpoints

### Authentification
- `POST /api/auth/register` : Inscription
- `POST /api/auth/login` : Connexion
- `GET /api/auth/profile` : Profil utilisateur
- `PUT /api/auth/profile` : Mise à jour profil

### Intelligence Artificielle
- `POST /api/ai/chat` : Chat avec Claude
- `POST /api/ai/image/generate` : Génération d'images
- `POST /api/ai/analyze` : Analyse de documents
- `POST /api/ai/code` : Assistant de code
- `GET /api/ai/conversations` : Liste conversations
- `DELETE /api/ai/conversations/:id` : Supprimer conversation

### Cloud Storage
- `POST /api/cloud/upload` : Upload fichier
- `GET /api/cloud/files` : Liste fichiers
- `GET /api/cloud/download/:id` : Télécharger fichier
- `POST /api/cloud/share/:id` : Partager fichier
- `DELETE /api/cloud/files/:id` : Supprimer fichier
- `GET /api/cloud/stats` : Statistiques stockage

### Convertisseur
- `POST /api/converter/image` : Conversion image
- `POST /api/converter/document` : Conversion document
- `POST /api/converter/audio` : Conversion audio
- `POST /api/converter/video` : Conversion vidéo
- `GET /api/converter/formats` : Formats supportés

### UNO
- `POST /api/uno/games/create` : Créer partie
- `GET /api/uno/stats` : Statistiques joueur
- `GET /api/uno/leaderboard` : Classement global
- `POST /api/uno/stats/update` : Mettre à jour stats

### WebSocket Events (UNO)
- `uno:createGame` : Créer une partie
- `uno:joinGame` : Rejoindre une partie
- `uno:startGame` : Démarrer la partie
- `uno:playCard` : Jouer une carte
- `uno:drawCard` : Piocher une carte
- `uno:chatMessage` : Envoyer un message
- `uno:leaveGame` : Quitter la partie

## 🔧 Configuration Avancée

### Limites de Stockage
Modifier dans `backend/models/User.js` :
```javascript
limit: 5368709120 // 5 GB par défaut
```

### Taille Max Upload
Modifier dans `backend/routes/cloud.js` :
```javascript
limits: {
  fileSize: 100 * 1024 * 1024 // 100 MB
}
```

### Expiration Token JWT
Modifier dans `backend/routes/auth.js` :
```javascript
expiresIn: '7d' // 7 jours par défaut
```

## 🐛 Dépannage

### Erreur MongoDB Connection
```bash
# Vérifier que MongoDB est lancé
sudo systemctl status mongod

# Redémarrer MongoDB
sudo systemctl restart mongod
```

### Erreur CORS
Vérifier que `FRONTEND_URL` dans `.env` correspond à l'URL du frontend.

### Erreur Anthropic API
Vérifier que votre clé API est valide et a des crédits disponibles.

### Port déjà utilisé
```bash
# Tuer le processus sur le port 5000
npx kill-port 5000

# Ou changer le port dans .env
PORT=5001
```

## 📝 TODO / Améliorations Futures

- [ ] Implémenter ffmpeg pour conversions audio/vidéo
- [ ] Ajouter authentification OAuth (Google, GitHub)
- [ ] Système de dossiers hiérarchiques pour Cloud
- [ ] Édition d'images en ligne
- [ ] Compression automatique des uploads
- [ ] Prévisualisation PDFs dans le navigateur
- [ ] Mode hors ligne avec Service Worker
- [ ] Tests unitaires et d'intégration
- [ ] Docker Compose pour déploiement facile
- [ ] Rate limiting API
- [ ] Logs et monitoring
- [ ] Sauvegarde automatique base de données

## 📄 Licence

MIT License - Libre d'utilisation

## 👨‍💻 Auteur

Développé pour **Toto Space** - Plateforme tout-en-un

---

**Note** : Pour un usage en production, pensez à :
- Configurer un reverse proxy (nginx)
- Activer HTTPS
- Implémenter un système de backup
- Monitorer les performances
- Mettre en place des logs structurés
- Configurer un CDN pour les assets
