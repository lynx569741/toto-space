const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  filename: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  path: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['image', 'video', 'audio', 'document', 'other'],
    default: 'other'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  shareToken: {
    type: String,
    unique: true,
    sparse: true
  },
  thumbnail: {
    type: String,
    default: null
  },
  metadata: {
    width: Number,
    height: Number,
    duration: Number,
    pages: Number
  },
  tags: [{
    type: String
  }],
  folder: {
    type: String,
    default: '/'
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  },
  lastAccessed: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index pour recherche rapide
fileSchema.index({ userId: 1, filename: 1 });
fileSchema.index({ userId: 1, category: 1 });
fileSchema.index({ shareToken: 1 });

// Méthode pour générer un token de partage
fileSchema.methods.generateShareToken = function() {
  const crypto = require('crypto');
  this.shareToken = crypto.randomBytes(16).toString('hex');
  return this.shareToken;
};

module.exports = mongoose.model('File', fileSchema);
