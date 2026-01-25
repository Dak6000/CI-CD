#!/bin/bash

# Script pour tester Docker localement

echo "🧪 Test Docker local..."

# Variables
IMAGE_NAME="demo-app"
CONTAINER_NAME="demo-app-test"
PORT=3000

# Construire l'image
echo "🏗️  Construction de l'image..."
docker build -t ${IMAGE_NAME}:test ./app

# Arrêter et supprimer le conteneur existant
docker stop ${CONTAINER_NAME} 2>/dev/null || true
docker rm ${CONTAINER_NAME} 2>/dev/null || true

# Lancer le conteneur
echo "🚀 Lancement du conteneur..."
docker run -d \
  --name ${CONTAINER_NAME} \
  -p ${PORT}:3000 \
  --health-cmd="curl -f http://localhost:3000/health || exit 1" \
  --health-interval=30s \
  --health-timeout=3s \
  --health-retries=3 \
  ${IMAGE_NAME}:test

# Attendre que le conteneur soit prêt
echo "⏳ Attente du démarrage..."
sleep 5

# Vérifier l'état du conteneur
echo "📊 État du conteneur:"
docker ps --filter "name=${CONTAINER_NAME}"

# Tester l'application
echo "🔍 Test de l'application..."
curl -f http://localhost:${PORT}/ || echo "❌ L'application ne répond pas"
curl -f http://localhost:${PORT}/health || echo "❌ Health check échoué"

# Voir les logs
echo "📝 Logs du conteneur:"
docker logs ${CONTAINER_NAME} --tail 20

# Nettoyer
echo "🧹 Nettoyage..."
docker stop ${CONTAINER_NAME}
docker rm ${CONTAINER_NAME}
docker rmi ${IMAGE_NAME}:test

echo "✅ Test Docker local terminé!"