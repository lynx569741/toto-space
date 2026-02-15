const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const User = require('../models/User');

// Modèle de partie UNO en mémoire (pour WebSocket)
// Les parties actives sont gérées dans server.js via WebSocket

// Créer une nouvelle partie
router.post('/games/create', authMiddleware, async (req, res) => {
  try {
    const { name, isPrivate, maxPlayers } = req.body;

    const gameId = require('crypto').randomBytes(8).toString('hex');
    const roomCode = isPrivate ? Math.random().toString(36).substring(2, 8).toUpperCase() : null;

    res.json({
      success: true,
      game: {
        id: gameId,
        name: name || `Partie de ${req.user.username}`,
        host: req.user.username,
        hostId: req.userId,
        isPrivate: isPrivate || false,
        roomCode: roomCode,
        maxPlayers: maxPlayers || 4,
        status: 'waiting',
        createdAt: new Date()
      }
    });

  } catch (error) {
    console.error('Erreur création partie:', error);
    res.status(500).json({ 
      error: 'Erreur lors de la création',
      message: error.message 
    });
  }
});

// Statistiques UNO du joueur
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    res.json({
      success: true,
      stats: user.unoStats,
      winRate: user.unoStats.gamesPlayed > 0 
        ? ((user.unoStats.gamesWon / user.unoStats.gamesPlayed) * 100).toFixed(2)
        : 0
    });

  } catch (error) {
    console.error('Erreur statistiques UNO:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
});

// Classement global
router.get('/leaderboard', authMiddleware, async (req, res) => {
  try {
    const topPlayers = await User.find()
      .sort({ 'unoStats.totalPoints': -1 })
      .limit(100)
      .select('username avatar unoStats');

    const leaderboard = topPlayers.map((user, index) => ({
      rank: index + 1,
      username: user.username,
      avatar: user.avatar,
      gamesPlayed: user.unoStats.gamesPlayed,
      gamesWon: user.unoStats.gamesWon,
      totalPoints: user.unoStats.totalPoints,
      winRate: user.unoStats.gamesPlayed > 0 
        ? ((user.unoStats.gamesWon / user.unoStats.gamesPlayed) * 100).toFixed(2)
        : 0
    }));

    res.json({
      success: true,
      leaderboard: leaderboard
    });

  } catch (error) {
    console.error('Erreur classement:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
});

// Mettre à jour les statistiques après une partie
router.post('/stats/update', authMiddleware, async (req, res) => {
  try {
    const { won, points } = req.body;

    const user = await User.findById(req.userId);
    
    user.unoStats.gamesPlayed += 1;
    if (won) {
      user.unoStats.gamesWon += 1;
    }
    user.unoStats.totalPoints += points || 0;

    await user.save();

    res.json({
      success: true,
      stats: user.unoStats
    });

  } catch (error) {
    console.error('Erreur mise à jour stats:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
});

module.exports = router;
