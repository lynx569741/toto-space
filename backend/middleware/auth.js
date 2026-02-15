const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    // Récupération du token depuis le header
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ 
        error: 'Authentification requise',
        message: 'Aucun token fourni' 
      });
    }

    // Vérification du token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Recherche de l'utilisateur
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return res.status(401).json({ 
        error: 'Authentification invalide',
        message: 'Utilisateur non trouvé' 
      });
    }

    // Ajout des infos utilisateur à la requête
    req.user = user;
    req.userId = user._id;
    req.token = token;

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        error: 'Token invalide',
        message: 'Le token fourni est invalide' 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token expiré',
        message: 'Votre session a expiré, veuillez vous reconnecter' 
      });
    }

    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
};

module.exports = authMiddleware;
