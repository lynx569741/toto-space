#!/bin/bash

# Script de déploiement Toto Space
# Usage: ./deploy.sh [dev|prod]

set -e

MODE=${1:-dev}
echo "🚀 Déploiement de Toto Space en mode: $MODE"

# Couleurs pour les messages
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Fonction de log
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERREUR]${NC} $1"
    exit 1
}

success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

# Vérifier les prérequis
log "Vérification des prérequis..."

if ! command -v node &> /dev/null; then
    error "Node.js n'est pas installé. Téléchargez-le sur https://nodejs.org/"
fi

if ! command -v npm &> /dev/null; then
    error "npm n'est pas installé."
fi

success "Node.js $(node --version) et npm $(npm --version) sont installés"

# Vérifier MongoDB (développement) ou Docker (production)
if [ "$MODE" == "dev" ]; then
    if ! command -v mongod &> /dev/null; then
        log "MongoDB n'est pas installé. Installation recommandée ou utiliser Docker."
    else
        success "MongoDB est disponible"
    fi
elif [ "$MODE" == "prod" ]; then
    if ! command -v docker &> /dev/null || ! command -v docker-compose &> /dev/null; then
        error "Docker et Docker Compose sont requis pour le mode production"
    fi
    success "Docker $(docker --version) est installé"
fi

# Installation Backend
log "Installation des dépendances backend..."
cd backend
npm install
success "Dépendances backend installées"

# Vérifier .env
if [ ! -f ".env" ]; then
    log "Création du fichier .env backend..."
    cp .env.example .env
    echo -e "${RED}⚠️  IMPORTANT: Éditez backend/.env et ajoutez votre clé API Anthropic${NC}"
fi

cd ..

# Installation Frontend
log "Installation des dépendances frontend..."
cd frontend
npm install
success "Dépendances frontend installées"

cd ..

# Déploiement selon le mode
if [ "$MODE" == "dev" ]; then
    log "Mode développement - Configuration des scripts de démarrage..."
    
    # Créer un script de démarrage
    cat > start-dev.sh << 'EOF'
#!/bin/bash
echo "🚀 Démarrage de Toto Space en mode développement"

# Fonction pour tuer les processus à la sortie
cleanup() {
    echo "🛑 Arrêt des serveurs..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit
}

trap cleanup EXIT INT TERM

# Démarrer MongoDB si installé localement
if command -v mongod &> /dev/null; then
    echo "📊 Vérification de MongoDB..."
    if ! pgrep -x mongod > /dev/null; then
        echo "Démarrage de MongoDB..."
        sudo systemctl start mongod 2>/dev/null || echo "Démarrez MongoDB manuellement"
    fi
fi

# Démarrer le backend
echo "🔧 Démarrage du backend..."
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

# Attendre que le backend soit prêt
sleep 3

# Démarrer le frontend
echo "🎨 Démarrage du frontend..."
cd frontend
npm start &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Toto Space est démarré!"
echo "📡 Backend: http://localhost:5000"
echo "🌐 Frontend: http://localhost:3000"
echo ""
echo "Appuyez sur Ctrl+C pour arrêter"

# Attendre que les processus se terminent
wait
EOF
    
    chmod +x start-dev.sh
    success "Script de démarrage créé: ./start-dev.sh"
    
    echo ""
    echo -e "${GREEN}═══════════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}  Installation terminée !${NC}"
    echo -e "${GREEN}═══════════════════════════════════════════════════════${NC}"
    echo ""
    echo "📝 Prochaines étapes:"
    echo "  1. Éditez backend/.env et ajoutez votre clé API Anthropic"
    echo "  2. Lancez: ./start-dev.sh"
    echo "  3. Ouvrez http://localhost:3000"
    echo ""
    
elif [ "$MODE" == "prod" ]; then
    log "Mode production - Configuration Docker..."
    
    # Vérifier le fichier .env pour Docker
    if [ ! -f ".env" ]; then
        log "Création du fichier .env pour Docker..."
        cp .env.docker.example .env
        echo -e "${RED}⚠️  IMPORTANT: Éditez .env et configurez vos variables${NC}"
        exit 0
    fi
    
    # Build et démarrage avec Docker Compose
    log "Construction des images Docker..."
    docker-compose build
    
    log "Démarrage des conteneurs..."
    docker-compose up -d
    
    success "Conteneurs démarrés"
    
    echo ""
    echo -e "${GREEN}═══════════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}  Déploiement production terminé !${NC}"
    echo -e "${GREEN}═══════════════════════════════════════════════════════${NC}"
    echo ""
    echo "📊 État des conteneurs:"
    docker-compose ps
    echo ""
    echo "📝 Commandes utiles:"
    echo "  • Voir les logs: docker-compose logs -f"
    echo "  • Arrêter: docker-compose down"
    echo "  • Redémarrer: docker-compose restart"
    echo ""
    echo "🌐 Application disponible sur:"
    echo "  • Frontend: http://localhost:3000"
    echo "  • Backend: http://localhost:5000"
    echo ""
fi

success "Déploiement terminé avec succès! 🎉"
