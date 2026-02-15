const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const sharp = require('sharp');
const { PDFDocument } = require('pdf-lib');
const mammoth = require('mammoth');
const authMiddleware = require('../middleware/auth');

// Configuration multer pour les conversions
const upload = multer({
  dest: path.join(__dirname, '../temp'),
  limits: {
    fileSize: 50 * 1024 * 1024 // 50 MB
  }
});

// Conversion d'images
router.post('/image', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier fourni' });
    }

    const { format, quality, width, height } = req.body;
    const outputFormat = format || 'png';
    const outputPath = req.file.path + '.' + outputFormat;

    let converter = sharp(req.file.path);

    // Redimensionnement si demandé
    if (width || height) {
      converter = converter.resize(
        width ? parseInt(width) : null,
        height ? parseInt(height) : null,
        { fit: 'inside' }
      );
    }

    // Conversion selon le format
    switch (outputFormat.toLowerCase()) {
      case 'jpg':
      case 'jpeg':
        await converter.jpeg({ quality: parseInt(quality) || 90 }).toFile(outputPath);
        break;
      case 'png':
        await converter.png({ quality: parseInt(quality) || 90 }).toFile(outputPath);
        break;
      case 'webp':
        await converter.webp({ quality: parseInt(quality) || 90 }).toFile(outputPath);
        break;
      case 'avif':
        await converter.avif({ quality: parseInt(quality) || 90 }).toFile(outputPath);
        break;
      case 'tiff':
        await converter.tiff().toFile(outputPath);
        break;
      default:
        await converter.toFile(outputPath);
    }

    // Lire le fichier converti
    const convertedFile = await fs.readFile(outputPath);
    const base64 = convertedFile.toString('base64');

    // Nettoyer les fichiers temporaires
    await fs.unlink(req.file.path);
    await fs.unlink(outputPath);

    res.json({
      success: true,
      format: outputFormat,
      data: `data:image/${outputFormat};base64,${base64}`,
      size: convertedFile.length
    });

  } catch (error) {
    console.error('Erreur conversion image:', error);
    res.status(500).json({ 
      error: 'Erreur lors de la conversion',
      message: error.message 
    });
  }
});

// Conversion de documents
router.post('/document', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier fourni' });
    }

    const { format } = req.body;
    const fileExtension = path.extname(req.file.originalname).toLowerCase();

    let result = {};

    // DOCX vers texte/HTML
    if (fileExtension === '.docx' && (format === 'txt' || format === 'html')) {
      const fileBuffer = await fs.readFile(req.file.path);
      
      if (format === 'txt') {
        const { value } = await mammoth.extractRawText({ buffer: fileBuffer });
        result = {
          success: true,
          format: 'txt',
          content: value
        };
      } else if (format === 'html') {
        const { value } = await mammoth.convertToHtml({ buffer: fileBuffer });
        result = {
          success: true,
          format: 'html',
          content: value
        };
      }
    }
    // Texte vers PDF
    else if ((fileExtension === '.txt' || format === 'pdf')) {
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([600, 800]);
      
      let content = '';
      if (fileExtension === '.txt') {
        content = await fs.readFile(req.file.path, 'utf-8');
      } else {
        content = req.body.content || 'Document vide';
      }

      const { height } = page.getSize();
      page.drawText(content.substring(0, 1000), {
        x: 50,
        y: height - 50,
        size: 12
      });

      const pdfBytes = await pdfDoc.save();
      const base64 = Buffer.from(pdfBytes).toString('base64');

      result = {
        success: true,
        format: 'pdf',
        data: `data:application/pdf;base64,${base64}`,
        size: pdfBytes.length
      };
    }
    // PDF vers texte
    else if (fileExtension === '.pdf' && format === 'txt') {
      result = {
        success: true,
        format: 'txt',
        content: 'Extraction PDF vers texte nécessite pdf-parse ou pdfjs-dist. Fonctionnalité à implémenter.',
        note: 'Installez pdf-parse pour extraire le texte des PDFs'
      };
    }
    else {
      result = {
        success: false,
        error: 'Conversion non supportée',
        message: `La conversion de ${fileExtension} vers ${format} n'est pas encore implémentée`
      };
    }

    // Nettoyer le fichier temporaire
    await fs.unlink(req.file.path);

    res.json(result);

  } catch (error) {
    console.error('Erreur conversion document:', error);
    res.status(500).json({ 
      error: 'Erreur lors de la conversion',
      message: error.message 
    });
  }
});

// Conversion audio (note: nécessite ffmpeg installé)
router.post('/audio', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier fourni' });
    }

    const { format, bitrate } = req.body;
    
    res.json({
      success: true,
      message: 'Conversion audio nécessite ffmpeg',
      note: 'Installez ffmpeg et utilisez fluent-ffmpeg pour les conversions audio',
      inputFile: req.file.originalname,
      requestedFormat: format,
      requestedBitrate: bitrate
    });

    // Nettoyer
    await fs.unlink(req.file.path);

  } catch (error) {
    console.error('Erreur conversion audio:', error);
    res.status(500).json({ 
      error: 'Erreur lors de la conversion',
      message: error.message 
    });
  }
});

// Conversion vidéo (note: nécessite ffmpeg installé)
router.post('/video', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier fourni' });
    }

    const { format, quality, resolution } = req.body;
    
    res.json({
      success: true,
      message: 'Conversion vidéo nécessite ffmpeg',
      note: 'Installez ffmpeg et utilisez fluent-ffmpeg pour les conversions vidéo',
      inputFile: req.file.originalname,
      requestedFormat: format,
      requestedQuality: quality,
      requestedResolution: resolution
    });

    // Nettoyer
    await fs.unlink(req.file.path);

  } catch (error) {
    console.error('Erreur conversion vidéo:', error);
    res.status(500).json({ 
      error: 'Erreur lors de la conversion',
      message: error.message 
    });
  }
});

// Liste des formats supportés
router.get('/formats', authMiddleware, (req, res) => {
  res.json({
    success: true,
    formats: {
      image: {
        input: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'tiff', 'bmp'],
        output: ['jpg', 'png', 'webp', 'avif', 'tiff']
      },
      document: {
        input: ['txt', 'docx', 'pdf'],
        output: ['txt', 'html', 'pdf']
      },
      audio: {
        note: 'Nécessite ffmpeg',
        input: ['mp3', 'wav', 'ogg', 'flac', 'm4a'],
        output: ['mp3', 'wav', 'ogg', 'flac']
      },
      video: {
        note: 'Nécessite ffmpeg',
        input: ['mp4', 'avi', 'mov', 'mkv', 'webm'],
        output: ['mp4', 'avi', 'webm', 'gif']
      }
    }
  });
});

module.exports = router;
