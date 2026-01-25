#!/bin/bash

# Script pour construire et pousser l'image Docker
# Utilisation: ./scripts/build-docker.sh [tag]

set -e  # Arrêter en cas d'erreur

echo "🔨 Démarrage du build Docker..."

# Variables
IMAGE_NAME="demo-app"
DOCKER_USERNAME="${DOCKER_USERNAME}"
DOCKER_PASSWORD="${DOCKER_PASSWORD}"
TAG="${1:-latest}"

# Vérifier les variables d'environnement
if [ -z "$DOCKER_USERNAME" ] || [ -z "$DOCKER_PASSWORD" ]; then
    echo "❌ Erreur: Variables DOCKER_USERNAME ou DOCKER_PASSWORD non définies"
    exit 1
fi

# Aller dans le répertoire de l'application
cd app

# Construire l'image
echo "🏗️  Construction de l'image Docker..."
docker build -t ${IMAGE_NAME}:${TAG} .

# Tagger pour Docker Hub
docker tag ${IMAGE_NAME}:${TAG} ${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}

# Se connecter à Docker Hub
echo "🔐 Connexion à Docker Hub..."
echo "${DOCKER_PASSWORD}" | docker login -u "${DOCKER_USERNAME}" --password-stdin

# Pousser l'image
echo "🚀 Pushing image to Docker Hub..."
docker push ${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}

# Nettoyer (optionnel)
echo "🧹 Nettoyage des images locales..."
docker rmi ${IMAGE_NAME}:${TAG} ${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}

echo "✅ Build et push Docker terminés avec succès!"
echo "📦 Image: ${DOCKER_USERNAME}/${IMAGE_NAME}:${TAG}"