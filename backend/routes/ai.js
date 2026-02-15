const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');
const authMiddleware = require('../middleware/auth');
const Conversation = require('../models/Conversation');

// Initialisation du client Anthropic
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

// Chat conversationnel
router.post('/chat', authMiddleware, async (req, res) => {
  try {
    const { message, conversationId, systemPrompt } = req.body;

    if (!message) {
      return res.status(400).json({ 
        error: 'Message requis',
        message: 'Le message ne peut pas être vide' 
      });
    }

    // Récupération ou création de la conversation
    let conversation;
    if (conversationId) {
      conversation = await Conversation.findOne({ 
        _id: conversationId, 
        userId: req.userId 
      });
    }

    if (!conversation) {
      conversation = new Conversation({
        userId: req.userId,
        type: 'chat',
        messages: []
      });
    }

    // Ajout du message utilisateur
    conversation.messages.push({
      role: 'user',
      content: message,
      type: 'text'
    });

    // Préparation des messages pour Claude
    const messages = conversation.messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    // Appel à l'API Claude
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: systemPrompt || 'Tu es un assistant intelligent et serviable intégré dans Toto Space, une plateforme multifonctionnelle. Réponds de manière claire, précise et amicale.',
      messages: messages
    });

    const assistantMessage = response.content[0].text;

    // Ajout de la réponse à la conversation
    conversation.messages.push({
      role: 'assistant',
      content: assistantMessage,
      type: 'text',
      metadata: {
        model: 'claude-sonnet-4-20250514',
        tokens: response.usage.output_tokens
      }
    });

    // Génération automatique d'un titre si c'est le premier échange
    if (conversation.messages.length === 2 && conversation.title === 'Nouvelle conversation') {
      const titleWords = message.split(' ').slice(0, 6).join(' ');
      conversation.title = titleWords.length > 40 
        ? titleWords.substring(0, 40) + '...' 
        : titleWords;
    }

    conversation.updatedAt = new Date();
    await conversation.save();

    res.json({
      success: true,
      conversationId: conversation._id,
      message: assistantMessage,
      usage: response.usage
    });

  } catch (error) {
    console.error('Erreur AI Chat:', error);
    res.status(500).json({ 
      error: 'Erreur lors du traitement',
      message: error.message 
    });
  }
});

// Génération d'images (avec Anthropic qui peut analyser et générer des prompts)
router.post('/image/generate', authMiddleware, async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ 
        error: 'Prompt requis',
        message: 'Le prompt ne peut pas être vide' 
      });
    }

    // Utiliser Claude pour améliorer le prompt
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: `Améliore ce prompt pour la génération d'image de manière créative et détaillée, en restant fidèle à l'intention originale. Réponds uniquement avec le prompt amélioré, sans explication : "${prompt}"`
      }]
    });

    const enhancedPrompt = response.content[0].text;

    // Note: Pour une vraie génération d'image, il faudrait intégrer une API comme DALL-E, Midjourney, Stable Diffusion
    // Ici on retourne le prompt amélioré
    res.json({
      success: true,
      originalPrompt: prompt,
      enhancedPrompt: enhancedPrompt,
      message: 'Prompt amélioré généré. Intégrez une API de génération d\'images (DALL-E, Stable Diffusion) pour générer réellement l\'image.'
    });

  } catch (error) {
    console.error('Erreur génération image:', error);
    res.status(500).json({ 
      error: 'Erreur lors du traitement',
      message: error.message 
    });
  }
});

// Analyse de document/image
router.post('/analyze', authMiddleware, async (req, res) => {
  try {
    const { content, type, prompt } = req.body;

    if (!content) {
      return res.status(400).json({ 
        error: 'Contenu requis',
        message: 'Le contenu à analyser ne peut pas être vide' 
      });
    }

    let messageContent;

    if (type === 'image') {
      // Analyse d'image avec vision
      messageContent = [
        {
          type: 'image',
          source: {
            type: 'base64',
            media_type: 'image/jpeg',
            data: content.split(',')[1] // Retirer le préfixe data:image/...
          }
        },
        {
          type: 'text',
          text: prompt || 'Analyse cette image en détail et décris ce que tu vois.'
        }
      ];
    } else {
      // Analyse de texte/document
      messageContent = prompt 
        ? `${prompt}\n\nContenu à analyser:\n${content}`
        : `Analyse ce contenu et fournis un résumé détaillé:\n\n${content}`;
    }

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [{
        role: 'user',
        content: messageContent
      }]
    });

    const analysis = response.content[0].text;

    res.json({
      success: true,
      analysis: analysis,
      usage: response.usage
    });

  } catch (error) {
    console.error('Erreur analyse:', error);
    res.status(500).json({ 
      error: 'Erreur lors de l\'analyse',
      message: error.message 
    });
  }
});

// Assistant de code
router.post('/code', authMiddleware, async (req, res) => {
  try {
    const { prompt, code, language } = req.body;

    if (!prompt && !code) {
      return res.status(400).json({ 
        error: 'Prompt ou code requis',
        message: 'Vous devez fournir un prompt ou du code' 
      });
    }

    let messageContent = '';
    
    if (code) {
      messageContent = `Voici du code ${language || ''}:\n\n\`\`\`${language || ''}\n${code}\n\`\`\`\n\n${prompt || 'Analyse ce code, explique-le et suggère des améliorations.'}`;
    } else {
      messageContent = `En tant qu'assistant de programmation expert, aide-moi avec ceci: ${prompt}`;
    }

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: 'Tu es un expert en programmation. Fournis du code propre, bien commenté et expliqué. Utilise les meilleures pratiques.',
      messages: [{
        role: 'user',
        content: messageContent
      }]
    });

    const codeResponse = response.content[0].text;

    res.json({
      success: true,
      response: codeResponse,
      usage: response.usage
    });

  } catch (error) {
    console.error('Erreur assistant code:', error);
    res.status(500).json({ 
      error: 'Erreur lors du traitement',
      message: error.message 
    });
  }
});

// Liste des conversations
router.get('/conversations', authMiddleware, async (req, res) => {
  try {
    const conversations = await Conversation.find({ 
      userId: req.userId,
      archived: false 
    })
    .sort({ updatedAt: -1 })
    .select('_id title type createdAt updatedAt messages')
    .limit(50);

    const conversationsWithPreview = conversations.map(conv => ({
      id: conv._id,
      title: conv.title,
      type: conv.type,
      createdAt: conv.createdAt,
      updatedAt: conv.updatedAt,
      messageCount: conv.messages.length,
      lastMessage: conv.messages[conv.messages.length - 1]?.content.substring(0, 100)
    }));

    res.json({
      success: true,
      conversations: conversationsWithPreview
    });

  } catch (error) {
    console.error('Erreur récupération conversations:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
});

// Récupération d'une conversation spécifique
router.get('/conversations/:id', authMiddleware, async (req, res) => {
  try {
    const conversation = await Conversation.findOne({ 
      _id: req.params.id,
      userId: req.userId 
    });

    if (!conversation) {
      return res.status(404).json({ 
        error: 'Conversation non trouvée' 
      });
    }

    res.json({
      success: true,
      conversation: conversation
    });

  } catch (error) {
    console.error('Erreur récupération conversation:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
});

// Suppression d'une conversation
router.delete('/conversations/:id', authMiddleware, async (req, res) => {
  try {
    const result = await Conversation.deleteOne({ 
      _id: req.params.id,
      userId: req.userId 
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ 
        error: 'Conversation non trouvée' 
      });
    }

    res.json({
      success: true,
      message: 'Conversation supprimée'
    });

  } catch (error) {
    console.error('Erreur suppression conversation:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
});

module.exports = router;
