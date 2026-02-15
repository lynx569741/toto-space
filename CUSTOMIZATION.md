# 🎨 Guide de Personnalisation - Toto Space

## Personnaliser l'Apparence

### Changer les Couleurs du Thème

Éditez `frontend/src/index.css` :

```css
:root {
  /* Modifier les couleurs du light mode */
  --accent-color: #6366f1; /* Couleur primaire */
  --success-color: #10b981; /* Vert pour succès */
  --error-color: #ef4444; /* Rouge pour erreurs */
}

[data-theme="dark"] {
  /* Modifier les couleurs du dark mode */
  --accent-color: #818cf8;
  --bg-primary: #0f172a; /* Fond principal */
}
```

### Changer le Logo et le Nom

1. **Nom de l'application** - Éditez `frontend/public/index.html` :
```html
<title>Votre Nom - Votre Slogan</title>
```

2. **Logo dans la navbar** - Éditez `frontend/src/index.js`, fonction `Navbar` :
```javascript
<h2 style={{ fontSize: '24px', fontWeight: 'bold' }}>
  Votre Nom
</h2>
```

3. **Favicon** - Remplacez `frontend/public/favicon.ico`

### Personnaliser les Traductions

Éditez `frontend/src/index.js`, objet `translations` :

```javascript
const translations = {
  fr: {
    welcome: 'Votre message de bienvenue',
    // ... autres traductions
  },
  en: {
    // Traductions anglaises
  },
  es: {
    // Ajouter l'espagnol par exemple
  }
};
```

## Ajouter de Nouvelles Fonctionnalités

### Ajouter un Nouvel Onglet

1. **Frontend** - Dans `frontend/src/index.js`, fonction `Dashboard` :

```javascript
const tabs = [
  { id: 'ai', label: t('ai'), icon: MessageSquare },
  { id: 'cloud', label: t('cloud'), icon: Upload },
  { id: 'converter', label: t('converter'), icon: FileText },
  { id: 'uno', label: t('uno'), icon: Play },
  // Ajouter votre nouvel onglet
  { id: 'mononglet', label: 'Mon Onglet', icon: Star }
];

// Dans le rendu
{activeTab === 'mononglet' && <MonOngletSection />}
```

2. **Créer le composant** :

```javascript
const MonOngletSection = () => {
  return (
    <div className="card">
      <h2>Mon Nouvel Onglet</h2>
      {/* Votre contenu ici */}
    </div>
  );
};
```

### Ajouter une Route API Backend

1. **Créer le fichier de route** - `backend/routes/maroute.js` :

```javascript
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

router.get('/test', authMiddleware, async (req, res) => {
  res.json({ message: 'Ma route fonctionne!' });
});

module.exports = router;
```

2. **Enregistrer dans server.js** :

```javascript
const maRoute = require('./routes/maroute');
app.use('/api/maroute', maRoute);
```

### Ajouter un Modèle MongoDB

Créer `backend/models/MonModele.js` :

```javascript
const mongoose = require('mongoose');

const monModeleSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  nom: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('MonModele', monModeleSchema);
```

## Améliorer les Fonctionnalités Existantes

### Ajouter Plus de Formats de Conversion

Éditez `backend/routes/converter.js` :

```javascript
// Ajouter un nouveau format
case 'gif':
  await converter.gif().toFile(outputPath);
  break;
```

### Personnaliser les Limites de Stockage

Dans `backend/models/User.js` :

```javascript
storage: {
  used: { type: Number, default: 0 },
  limit: { 
    type: Number, 
    default: 10737418240 // 10 GB au lieu de 5 GB
  }
}
```

### Ajouter des Règles UNO Personnalisées

Dans `backend/sockets/unoSocket.js`, classe `UnoGame` :

```javascript
// Par exemple, ajouter une règle "stacking"
if (card.value === '+2' && this.drawCount > 0) {
  // Permettre d'empiler les +2
  this.drawCount += 2;
}
```

## Optimisations

### Activer la Compression des Images

Dans `backend/routes/cloud.js` :

```javascript
// Compresser automatiquement les images à l'upload
if (category === 'image') {
  await sharp(req.file.path)
    .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 85 })
    .toFile(compressedPath);
}
```

### Ajouter un Cache Redis

1. Installer Redis :
```bash
npm install redis
```

2. Configurer dans `backend/server.js` :
```javascript
const redis = require('redis');
const redisClient = redis.createClient();

// Middleware de cache
const cacheMiddleware = async (req, res, next) => {
  const key = req.originalUrl;
  const cached = await redisClient.get(key);
  
  if (cached) {
    return res.json(JSON.parse(cached));
  }
  
  next();
};
```

### Pagination des Résultats

Dans vos routes API :

```javascript
router.get('/files', authMiddleware, async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const files = await File.find({ userId: req.userId })
    .skip(skip)
    .limit(limit)
    .sort({ uploadedAt: -1 });

  const total = await File.countDocuments({ userId: req.userId });

  res.json({
    files,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});
```

## Sécurité Avancée

### Rate Limiting

Installer express-rate-limit :

```bash
npm install express-rate-limit
```

Dans `backend/server.js` :

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limite par IP
});

app.use('/api/', limiter);
```

### Validation des Entrées

Installer express-validator :

```bash
npm install express-validator
```

Exemple d'utilisation :

```javascript
const { body, validationResult } = require('express-validator');

router.post('/register',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    // ... suite du code
  }
);
```

### HTTPS en Production

1. Obtenir un certificat SSL (Let's Encrypt) :
```bash
sudo certbot --nginx -d votredomaine.com
```

2. Configurer nginx pour HTTPS

3. Forcer HTTPS dans Express :
```javascript
app.use((req, res, next) => {
  if (req.header('x-forwarded-proto') !== 'https') {
    res.redirect(`https://${req.header('host')}${req.url}`);
  } else {
    next();
  }
});
```

## Tests

### Tests Unitaires Backend

Installer Jest :

```bash
npm install --save-dev jest supertest
```

Créer `backend/tests/auth.test.js` :

```javascript
const request = require('supertest');
const { app } = require('../server');

describe('Auth Routes', () => {
  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });
    
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('token');
  });
});
```

### Tests E2E Frontend

Installer Cypress :

```bash
npm install --save-dev cypress
```

Exemple de test :

```javascript
describe('Login', () => {
  it('should login successfully', () => {
    cy.visit('http://localhost:3000');
    cy.get('input[type="email"]').type('test@example.com');
    cy.get('input[type="password"]').type('password123');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
  });
});
```

## Monitoring et Logs

### Winston pour les Logs

```bash
npm install winston
```

Configuration dans `backend/utils/logger.js` :

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

module.exports = logger;
```

### Monitoring avec PM2

```bash
npm install -g pm2

# Démarrer l'application
pm2 start backend/server.js --name "toto-space"

# Monitoring
pm2 monit

# Logs
pm2 logs toto-space
```

## Déploiement Cloud

### Heroku

```bash
# Installer Heroku CLI
heroku create toto-space

# Ajouter MongoDB Atlas
heroku addons:create mongolab

# Variables d'environnement
heroku config:set ANTHROPIC_API_KEY=sk-ant-...

# Deploy
git push heroku main
```

### Vercel (Frontend)

```bash
npm install -g vercel
cd frontend
vercel --prod
```

### DigitalOcean / AWS / GCP

Utiliser le `docker-compose.yml` fourni et déployer sur une VM.

---

**Besoin d'aide ?** Consultez la documentation complète dans README.md ou QUICKSTART.md
