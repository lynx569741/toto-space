# 🚀 Guide de Démarrage Rapide - Toto Space

## Installation en 5 Minutes

### 1️⃣ Prérequis
```bash
# Vérifier Node.js (version 18+)
node --version

# Vérifier MongoDB
mongosh --version

# Si manquants, installer:
# Node.js: https://nodejs.org/
# MongoDB: https://www.mongodb.com/docs/manual/installation/
```

### 2️⃣ Obtenir une Clé API Anthropic
1. Aller sur https://console.anthropic.com/
2. S'inscrire / Se connecter
3. Aller dans "API Keys"
4. Créer une nouvelle clé
5. Copier la clé (format: `sk-ant-api03-...`)

### 3️⃣ Installation

```bash
# Cloner ou télécharger le projet
cd toto-space

# Backend
cd backend
npm install
cp .env.example .env

# Éditer .env et ajouter votre clé API
# JWT_SECRET=un_secret_aleatoire_tres_long
# ANTHROPIC_API_KEY=sk-ant-api03-VOTRE_CLE

# Frontend
cd ../frontend
npm install
```

### 4️⃣ Lancement

**Terminal 1 - MongoDB** (si pas déjà lancé)
```bash
# Linux/Mac
sudo systemctl start mongod

# Windows (installer MongoDB Community)
net start MongoDB

# Docker
docker run -d -p 27017:27017 mongo
```

**Terminal 2 - Backend**
```bash
cd backend
npm run dev

# Devrait afficher:
# ✅ Connecté à MongoDB
# 🚀 Serveur Toto Space démarré sur le port 5000
```

**Terminal 3 - Frontend**
```bash
cd frontend
npm start

# Ouvrira automatiquement http://localhost:3000
```

### 5️⃣ Premier Compte

1. Ouvrir http://localhost:3000
2. Cliquer sur "S'inscrire"
3. Remplir le formulaire :
   - Username: `admin`
   - Email: `admin@totospace.com`
   - Password: `password123`
4. Se connecter et explorer ! 🎉

## ⚡ Test Rapide des Fonctionnalités

### ✅ Tester l'IA
1. Aller dans l'onglet "Intelligence Artificielle"
2. Sélectionner "Chat"
3. Taper: "Bonjour, peux-tu m'aider ?"
4. Claude devrait répondre immédiatement

### ✅ Tester le Cloud
1. Onglet "Cloud Storage"
2. Cliquer "Upload"
3. Sélectionner une image
4. Elle apparaît dans votre galerie

### ✅ Tester le Convertisseur
1. Onglet "Convertisseur"
2. Uploader une image PNG
3. Choisir JPG comme format
4. Cliquer "Convertir"
5. Télécharger le résultat

### ✅ Tester UNO
1. Onglet "UNO en ligne"
2. Cliquer "Créer une partie"
3. Le code de partie s'affiche
4. (Ouvrir dans un 2e navigateur pour jouer à plusieurs)

## 🔧 Configuration Optionnelle

### Changer le Port Backend
```bash
# Dans backend/.env
PORT=5001
```

### Changer l'Espace de Stockage
```bash
# Dans backend/models/User.js, ligne ~40
limit: 10737418240 // 10 GB au lieu de 5 GB
```

### Activer le Dark Mode par Défaut
```bash
# Dans frontend/src/index.js, ligne ~96
const [theme, setTheme] = useState('dark'); // ou 'light'
```

### Changer la Langue par Défaut
```bash
# Dans frontend/src/index.js, ligne ~116
const [language, setLanguage] = useState('fr'); // ou 'en'
```

## 🐛 Problèmes Courants

### "Cannot connect to MongoDB"
```bash
# Solution 1: Démarrer MongoDB
sudo systemctl start mongod

# Solution 2: Vérifier l'URI dans .env
MONGODB_URI=mongodb://127.0.0.1:27017/totospace
```

### "ANTHROPIC_API_KEY not configured"
```bash
# Vérifier que la clé est dans backend/.env
ANTHROPIC_API_KEY=sk-ant-api03-VOTRE_CLE
```

### "Port 5000 already in use"
```bash
# Tuer le processus
npx kill-port 5000

# Ou changer le port dans .env
PORT=5001
```

### "Module not found"
```bash
# Réinstaller les dépendances
cd backend && npm install
cd frontend && npm install
```

### CORS Errors
```bash
# Vérifier dans backend/.env
FRONTEND_URL=http://localhost:3000

# Redémarrer le backend après changement
```

## 📱 Accès depuis un Autre Appareil

Pour accéder depuis votre téléphone/tablette sur le même réseau :

1. Trouver votre IP locale :
```bash
# Linux/Mac
ifconfig | grep "inet "

# Windows
ipconfig
```

2. Modifier les URLs :
```bash
# Frontend: frontend/.env
REACT_APP_API_URL=http://192.168.1.X:5000/api
REACT_APP_SOCKET_URL=http://192.168.1.X:5000

# Backend: backend/.env
FRONTEND_URL=http://192.168.1.X:3000
```

3. Redémarrer les deux serveurs

4. Accéder via : `http://192.168.1.X:3000`

## 🎯 Prochaines Étapes

- [ ] Créer plusieurs conversations IA
- [ ] Tester tous les modes IA (Chat, Image, Code, Document)
- [ ] Uploader différents types de fichiers
- [ ] Partager un fichier et tester le lien
- [ ] Convertir des images en plusieurs formats
- [ ] Créer une partie UNO et inviter des amis
- [ ] Personnaliser votre profil
- [ ] Tester le dark/light mode
- [ ] Switcher entre français et anglais

## 💡 Astuces

### Raccourcis Clavier
- `Enter` dans le chat IA : Envoyer le message
- `Ctrl + K` : Focus sur la recherche (à implémenter)

### Performance
- Les conversations IA sont sauvegardées automatiquement
- Les fichiers sont compressés lors de l'upload
- Les miniatures sont générées automatiquement pour les images

### Sécurité
- Changer immédiatement le `JWT_SECRET` en production
- Ne JAMAIS commiter le fichier `.env`
- Utiliser HTTPS en production

## 📞 Support

Si vous rencontrez des problèmes :

1. Vérifier les logs dans les terminaux backend/frontend
2. Consulter le README.md complet
3. Vérifier que toutes les dépendances sont installées
4. S'assurer que MongoDB est lancé
5. Tester la clé API Anthropic sur console.anthropic.com

---

**Bon développement ! 🚀**
