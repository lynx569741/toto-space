// Logique du jeu UNO
class UnoGame {
  constructor(id, hostId, hostName, settings) {
    this.id = id;
    this.hostId = hostId;
    this.players = [{
      id: hostId,
      username: hostName,
      hand: [],
      socketId: null
    }];
    this.settings = {
      maxPlayers: settings.maxPlayers || 4,
      isPrivate: settings.isPrivate || false,
      roomCode: settings.roomCode || null
    };
    this.deck = [];
    this.discardPile = [];
    this.currentPlayerIndex = 0;
    this.direction = 1; // 1 = sens horaire, -1 = antihoraire
    this.status = 'waiting'; // waiting, playing, finished
    this.currentColor = null;
    this.drawCount = 0;
    this.chatMessages = [];
  }

  initializeDeck() {
    const colors = ['red', 'yellow', 'green', 'blue'];
    const numbers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    const actions = ['skip', 'reverse', '+2'];
    
    this.deck = [];

    // Cartes numérotées
    colors.forEach(color => {
      numbers.forEach(number => {
        this.deck.push({ color, value: number, type: 'number' });
        if (number !== '0') {
          this.deck.push({ color, value: number, type: 'number' });
        }
      });
    });

    // Cartes action
    colors.forEach(color => {
      actions.forEach(action => {
        this.deck.push({ color, value: action, type: 'action' });
        this.deck.push({ color, value: action, type: 'action' });
      });
    });

    // Cartes spéciales
    for (let i = 0; i < 4; i++) {
      this.deck.push({ color: 'wild', value: 'wild', type: 'wild' });
      this.deck.push({ color: 'wild', value: '+4', type: 'wild' });
    }

    this.shuffleDeck();
  }

  shuffleDeck() {
    for (let i = this.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
    }
  }

  startGame() {
    if (this.players.length < 2) {
      throw new Error('Au moins 2 joueurs requis');
    }

    this.initializeDeck();
    
    // Distribuer 7 cartes à chaque joueur
    this.players.forEach(player => {
      player.hand = [];
      for (let i = 0; i < 7; i++) {
        player.hand.push(this.deck.pop());
      }
    });

    // Première carte de la défausse
    let firstCard;
    do {
      firstCard = this.deck.pop();
    } while (firstCard.type === 'wild'); // Pas de carte wild en premier

    this.discardPile.push(firstCard);
    this.currentColor = firstCard.color;
    this.status = 'playing';
  }

  addPlayer(playerId, username, socketId) {
    if (this.players.length >= this.settings.maxPlayers) {
      throw new Error('Partie pleine');
    }
    
    if (this.status !== 'waiting') {
      throw new Error('La partie a déjà commencé');
    }

    this.players.push({
      id: playerId,
      username: username,
      hand: [],
      socketId: socketId
    });
  }

  removePlayer(playerId) {
    const index = this.players.findIndex(p => p.id === playerId);
    if (index !== -1) {
      this.players.splice(index, 1);
      if (this.currentPlayerIndex >= this.players.length) {
        this.currentPlayerIndex = 0;
      }
    }
  }

  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  canPlayCard(card) {
    const topCard = this.discardPile[this.discardPile.length - 1];
    
    if (card.type === 'wild') return true;
    if (card.color === this.currentColor) return true;
    if (card.value === topCard.value) return true;
    
    return false;
  }

  playCard(playerId, cardIndex, chosenColor = null) {
    const player = this.players.find(p => p.id === playerId);
    if (!player) throw new Error('Joueur non trouvé');

    if (this.getCurrentPlayer().id !== playerId) {
      throw new Error('Ce n\'est pas votre tour');
    }

    const card = player.hand[cardIndex];
    if (!card) throw new Error('Carte invalide');

    if (!this.canPlayCard(card)) {
      throw new Error('Carte non jouable');
    }

    // Retirer la carte de la main
    player.hand.splice(cardIndex, 1);
    this.discardPile.push(card);

    // Gérer les effets de la carte
    this.handleCardEffect(card, chosenColor);

    // Vérifier si le joueur a gagné
    if (player.hand.length === 0) {
      this.status = 'finished';
      return { winner: player, gameOver: true };
    }

    // Passer au joueur suivant
    if (card.value !== 'skip') {
      this.nextPlayer();
    } else {
      this.nextPlayer();
      this.nextPlayer();
    }

    return { gameOver: false };
  }

  handleCardEffect(card, chosenColor) {
    switch (card.value) {
      case 'reverse':
        this.direction *= -1;
        break;
      case 'skip':
        // Le saut est géré dans playCard
        break;
      case '+2':
        this.drawCount += 2;
        break;
      case '+4':
        this.drawCount += 4;
        this.currentColor = chosenColor;
        break;
      case 'wild':
        this.currentColor = chosenColor;
        break;
      default:
        this.currentColor = card.color;
    }
  }

  drawCard(playerId) {
    const player = this.players.find(p => p.id === playerId);
    if (!player) throw new Error('Joueur non trouvé');

    if (this.getCurrentPlayer().id !== playerId) {
      throw new Error('Ce n\'est pas votre tour');
    }

    const cardsToDraw = this.drawCount > 0 ? this.drawCount : 1;
    this.drawCount = 0;

    for (let i = 0; i < cardsToDraw; i++) {
      if (this.deck.length === 0) {
        // Remélanger la défausse sauf la dernière carte
        const topCard = this.discardPile.pop();
        this.deck = this.discardPile;
        this.discardPile = [topCard];
        this.shuffleDeck();
      }
      player.hand.push(this.deck.pop());
    }

    this.nextPlayer();
  }

  nextPlayer() {
    this.currentPlayerIndex = (this.currentPlayerIndex + this.direction + this.players.length) % this.players.length;
  }

  addChatMessage(playerId, message) {
    const player = this.players.find(p => p.id === playerId);
    if (!player) return;

    this.chatMessages.push({
      username: player.username,
      message: message,
      timestamp: new Date()
    });

    // Garder seulement les 50 derniers messages
    if (this.chatMessages.length > 50) {
      this.chatMessages.shift();
    }
  }

  getGameState(forPlayerId = null) {
    return {
      id: this.id,
      status: this.status,
      players: this.players.map(p => ({
        id: p.id,
        username: p.username,
        cardCount: p.hand.length,
        hand: forPlayerId === p.id ? p.hand : null // Seul le joueur voit ses cartes
      })),
      currentPlayerId: this.getCurrentPlayer().id,
      currentColor: this.currentColor,
      topCard: this.discardPile[this.discardPile.length - 1],
      direction: this.direction,
      deckCount: this.deck.length,
      drawCount: this.drawCount,
      chatMessages: this.chatMessages.slice(-20) // 20 derniers messages
    };
  }
}

// Export de la logique WebSocket
module.exports = (io, games) => {
  io.on('connection', (socket) => {
    console.log('Nouveau client WebSocket connecté:', socket.id);

    // Créer une partie
    socket.on('uno:createGame', (data) => {
      try {
        const game = new UnoGame(
          data.gameId,
          data.userId,
          data.username,
          data.settings
        );
        
        games.set(data.gameId, game);
        socket.join(data.gameId);
        
        socket.emit('uno:gameCreated', {
          success: true,
          game: game.getGameState(data.userId)
        });
      } catch (error) {
        socket.emit('uno:error', { message: error.message });
      }
    });

    // Rejoindre une partie
    socket.on('uno:joinGame', (data) => {
      try {
        const game = games.get(data.gameId);
        if (!game) {
          throw new Error('Partie non trouvée');
        }

        game.addPlayer(data.userId, data.username, socket.id);
        socket.join(data.gameId);

        io.to(data.gameId).emit('uno:playerJoined', {
          player: {
            id: data.userId,
            username: data.username
          },
          gameState: game.getGameState()
        });

      } catch (error) {
        socket.emit('uno:error', { message: error.message });
      }
    });

    // Démarrer la partie
    socket.on('uno:startGame', (data) => {
      try {
        const game = games.get(data.gameId);
        if (!game) throw new Error('Partie non trouvée');
        if (game.hostId !== data.userId) throw new Error('Seul l\'hôte peut démarrer');

        game.startGame();

        game.players.forEach(player => {
          io.to(player.socketId).emit('uno:gameStarted', {
            gameState: game.getGameState(player.id)
          });
        });

      } catch (error) {
        socket.emit('uno:error', { message: error.message });
      }
    });

    // Jouer une carte
    socket.on('uno:playCard', (data) => {
      try {
        const game = games.get(data.gameId);
        if (!game) throw new Error('Partie non trouvée');

        const result = game.playCard(data.userId, data.cardIndex, data.chosenColor);

        game.players.forEach(player => {
          io.to(player.socketId).emit('uno:cardPlayed', {
            gameState: game.getGameState(player.id),
            gameOver: result.gameOver,
            winner: result.winner?.username
          });
        });

      } catch (error) {
        socket.emit('uno:error', { message: error.message });
      }
    });

    // Piocher une carte
    socket.on('uno:drawCard', (data) => {
      try {
        const game = games.get(data.gameId);
        if (!game) throw new Error('Partie non trouvée');

        game.drawCard(data.userId);

        game.players.forEach(player => {
          io.to(player.socketId).emit('uno:cardDrawn', {
            gameState: game.getGameState(player.id)
          });
        });

      } catch (error) {
        socket.emit('uno:error', { message: error.message });
      }
    });

    // Message de chat
    socket.on('uno:chatMessage', (data) => {
      try {
        const game = games.get(data.gameId);
        if (!game) throw new Error('Partie non trouvée');

        game.addChatMessage(data.userId, data.message);

        io.to(data.gameId).emit('uno:chatMessage', {
          username: data.username,
          message: data.message,
          timestamp: new Date()
        });

      } catch (error) {
        socket.emit('uno:error', { message: error.message });
      }
    });

    // Quitter une partie
    socket.on('uno:leaveGame', (data) => {
      try {
        const game = games.get(data.gameId);
        if (!game) return;

        game.removePlayer(data.userId);
        socket.leave(data.gameId);

        if (game.players.length === 0) {
          games.delete(data.gameId);
        } else {
          io.to(data.gameId).emit('uno:playerLeft', {
            username: data.username,
            gameState: game.getGameState()
          });
        }

      } catch (error) {
        socket.emit('uno:error', { message: error.message });
      }
    });

    socket.on('disconnect', () => {
      console.log('Client déconnecté:', socket.id);
      // Gérer la déconnexion et retirer le joueur des parties actives
    });
  });
};
