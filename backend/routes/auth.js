const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// Génération du token JWT
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { 
    expiresIn: '7d' 
  });
};

// Inscription
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, firstName, lastName } = req.body;

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ 
        error: 'Champs requis manquants',
        message: 'Username, email et mot de passe sont obligatoires' 
      });
    }

    // Vérification si l'utilisateur existe
    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });

    if (existingUser) {
      return res.status(400).json({ 
        error: 'Utilisateur existant',
        message: existingUser.email === email 
          ? 'Cet email est déjà utilisé' 
          : 'Ce nom d\'utilisateur est déjà pris'
      });
    }

    // Création de l'utilisateur
    const user = new User({
      username,
      email,
      password,
      firstName,
      lastName
    });

    await user.save();

    // Génération du token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Inscription réussie',
      token,
      user: user.getPublicProfile()
    });

  } catch (error) {
    console.error('Erreur inscription:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
});

// Connexion
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ 
        error: 'Champs requis manquants',
        message: 'Email et mot de passe sont obligatoires' 
      });
    }

    // Recherche de l'utilisateur
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ 
        error: 'Authentification échouée',
        message: 'Email ou mot de passe incorrect' 
      });
    }

    // Vérification du mot de passe
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: 'Authentification échouée',
        message: 'Email ou mot de passe incorrect' 
      });
    }

    // Mise à jour de la dernière connexion
    user.lastLogin = new Date();
    await user.save();

    // Génération du token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Connexion réussie',
      token,
      user: user.getPublicProfile()
    });

  } catch (error) {
    console.error('Erreur connexion:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
});

// Récupération du profil utilisateur
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    res.json({
      success: true,
      user: req.user.getPublicProfile()
    });
  } catch (error) {
    console.error('Erreur profil:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
});

// Mise à jour du profil
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { firstName, lastName, preferences } = req.body;
    const user = req.user;

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (preferences) {
      if (preferences.language) user.preferences.language = preferences.language;
      if (preferences.theme) user.preferences.theme = preferences.theme;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profil mis à jour',
      user: user.getPublicProfile()
    });

  } catch (error) {
    console.error('Erreur mise à jour profil:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
});

// Vérification du token
router.get('/verify', authMiddleware, async (req, res) => {
  res.json({
    success: true,
    valid: true,
    user: req.user.getPublicProfile()
  });
});

module.exports = router;
