const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');
const sharp = require('sharp');
const authMiddleware = require('../middleware/auth');
const File = require('../models/File');
const User = require('../models/User');

// Configuration du stockage multer
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const userDir = path.join(__dirname, '../uploads', req.userId.toString());
    try {
      await fs.mkdir(userDir, { recursive: true });
      cb(null, userDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + crypto.randomBytes(6).toString('hex');
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100 MB
  },
  fileFilter: (req, file, cb) => {
    // Accepter tous les types de fichiers
    cb(null, true);
  }
});

// Déterminer la catégorie du fichier
const getFileCategory = (mimeType) => {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (mimeType.includes('pdf') || mimeType.includes('document') || 
      mimeType.includes('text') || mimeType.includes('word') || 
      mimeType.includes('excel') || mimeType.includes('powerpoint')) {
    return 'document';
  }
  return 'other';
};

// Générer une miniature pour les images
const generateThumbnail = async (filePath, filename) => {
  try {
    const thumbnailDir = path.join(path.dirname(filePath), 'thumbnails');
    await fs.mkdir(thumbnailDir, { recursive: true });
    
    const thumbnailPath = path.join(thumbnailDir, 'thumb_' + filename);
    
    await sharp(filePath)
      .resize(200, 200, { fit: 'cover' })
      .jpeg({ quality: 80 })
      .toFile(thumbnailPath);
    
    return thumbnailPath;
  } catch (error) {
    console.error('Erreur génération miniature:', error);
    return null;
  }
};

// Upload de fichier
router.post('/upload', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        error: 'Aucun fichier fourni' 
      });
    }

    const { folder, tags, isPublic } = req.body;
    const category = getFileCategory(req.file.mimetype);

    // Vérifier l'espace disponible
    const user = await User.findById(req.userId);
    if (user.storage.used + req.file.size > user.storage.limit) {
      // Supprimer le fichier uploadé
      await fs.unlink(req.file.path);
      return res.status(400).json({ 
        error: 'Espace de stockage insuffisant' 
      });
    }

    // Générer miniature si c'est une image
    let thumbnail = null;
    if (category === 'image') {
      thumbnail = await generateThumbnail(req.file.path, req.file.filename);
    }

    // Créer l'entrée dans la base de données
    const file = new File({
      userId: req.userId,
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      category: category,
      folder: folder || '/',
      tags: tags ? JSON.parse(tags) : [],
      isPublic: isPublic === 'true',
      thumbnail: thumbnail
    });

    await file.save();

    // Mettre à jour l'espace utilisé
    user.storage.used += req.file.size;
    await user.save();

    res.json({
      success: true,
      message: 'Fichier uploadé avec succès',
      file: {
        id: file._id,
        filename: file.originalName,
        size: file.size,
        category: file.category,
        uploadedAt: file.uploadedAt
      }
    });

  } catch (error) {
    console.error('Erreur upload:', error);
    res.status(500).json({ 
      error: 'Erreur lors de l\'upload',
      message: error.message 
    });
  }
});

// Liste des fichiers
router.get('/files', authMiddleware, async (req, res) => {
  try {
    const { folder, category, search, sortBy, order } = req.query;

    const query = { userId: req.userId };
    
    if (folder) query.folder = folder;
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { originalName: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const sort = {};
    sort[sortBy || 'uploadedAt'] = order === 'asc' ? 1 : -1;

    const files = await File.find(query)
      .sort(sort)
      .select('-path');

    res.json({
      success: true,
      files: files
    });

  } catch (error) {
    console.error('Erreur liste fichiers:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
});

// Téléchargement de fichier
router.get('/download/:id', authMiddleware, async (req, res) => {
  try {
    const file = await File.findOne({ 
      _id: req.params.id,
      userId: req.userId 
    });

    if (!file) {
      return res.status(404).json({ 
        error: 'Fichier non trouvé' 
      });
    }

    // Mettre à jour la date de dernier accès
    file.lastAccessed = new Date();
    await file.save();

    res.download(file.path, file.originalName);

  } catch (error) {
    console.error('Erreur téléchargement:', error);
    res.status(500).json({ 
      error: 'Erreur lors du téléchargement',
      message: error.message 
    });
  }
});

// Partage de fichier
router.post('/share/:id', authMiddleware, async (req, res) => {
  try {
    const file = await File.findOne({ 
      _id: req.params.id,
      userId: req.userId 
    });

    if (!file) {
      return res.status(404).json({ 
        error: 'Fichier non trouvé' 
      });
    }

    file.isPublic = true;
    const shareToken = file.generateShareToken();
    await file.save();

    const shareUrl = `${req.protocol}://${req.get('host')}/api/cloud/shared/${shareToken}`;

    res.json({
      success: true,
      shareUrl: shareUrl,
      shareToken: shareToken
    });

  } catch (error) {
    console.error('Erreur partage:', error);
    res.status(500).json({ 
      error: 'Erreur lors du partage',
      message: error.message 
    });
  }
});

// Accès fichier partagé
router.get('/shared/:token', async (req, res) => {
  try {
    const file = await File.findOne({ 
      shareToken: req.params.token,
      isPublic: true 
    });

    if (!file) {
      return res.status(404).json({ 
        error: 'Fichier partagé non trouvé' 
      });
    }

    file.lastAccessed = new Date();
    await file.save();

    res.download(file.path, file.originalName);

  } catch (error) {
    console.error('Erreur accès partagé:', error);
    res.status(500).json({ 
      error: 'Erreur lors de l\'accès',
      message: error.message 
    });
  }
});

// Suppression de fichier
router.delete('/files/:id', authMiddleware, async (req, res) => {
  try {
    const file = await File.findOne({ 
      _id: req.params.id,
      userId: req.userId 
    });

    if (!file) {
      return res.status(404).json({ 
        error: 'Fichier non trouvé' 
      });
    }

    // Supprimer le fichier physique
    try {
      await fs.unlink(file.path);
      if (file.thumbnail) {
        await fs.unlink(file.thumbnail);
      }
    } catch (err) {
      console.error('Erreur suppression fichier physique:', err);
    }

    // Mettre à jour l'espace utilisé
    const user = await User.findById(req.userId);
    user.storage.used -= file.size;
    await user.save();

    // Supprimer l'entrée de la base de données
    await file.deleteOne();

    res.json({
      success: true,
      message: 'Fichier supprimé'
    });

  } catch (error) {
    console.error('Erreur suppression:', error);
    res.status(500).json({ 
      error: 'Erreur lors de la suppression',
      message: error.message 
    });
  }
});

// Statistiques de stockage
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    const stats = await File.aggregate([
      { $match: { userId: req.userId } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalSize: { $sum: '$size' }
        }
      }
    ]);

    res.json({
      success: true,
      storage: {
        used: user.storage.used,
        limit: user.storage.limit,
        percentage: (user.storage.used / user.storage.limit * 100).toFixed(2)
      },
      byCategory: stats
    });

  } catch (error) {
    console.error('Erreur statistiques:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
});

module.exports = router;
