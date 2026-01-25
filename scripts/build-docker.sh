#!/bin/bash

echo "🔨 Building Docker image..."

cd app

# Build avec le SHA du commit
docker build -t demo-app:$(git rev-parse --short HEAD) .

echo "✅ Build completed"
echo "📦 Image: demo-app:$(git rev-parse --short HEAD)"