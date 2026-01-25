#!/bin/bash

set -e  # Stop on error

echo "🔨 BUILD AND TEST SCRIPT"
echo "========================"

# Variables
APP_DIR="app"
IMAGE_NAME="demo-app"
CONTAINER_NAME="demo-app-test"
PORT=3000

# Step 1: Run tests
echo ""
echo "1. 🧪 Running tests..."
cd $APP_DIR
npm test
cd ..

# Step 2: Build Docker image
echo ""
echo "2. 🐳 Building Docker image..."
cd $APP_DIR
docker build -t $IMAGE_NAME:local .
cd ..

# Step 3: Test Docker container
echo ""
echo "3. 🔍 Testing Docker container..."
docker run -d --name $CONTAINER_NAME -p $PORT:3000 $IMAGE_NAME:local

# Wait for container to start
echo "   Waiting for container to start..."
sleep 8

# Check if container is running
if docker ps | grep -q $CONTAINER_NAME; then
    echo "   ✅ Container is running"
else
    echo "   ❌ Container failed to start"
    docker logs $CONTAINER_NAME
    exit 1
fi

# Test HTTP endpoint
echo ""
echo "4. 🌐 Testing HTTP endpoints..."
if curl -s -f http://localhost:$PORT/health > /dev/null; then
    echo "   ✅ Health check passed"
else
    echo "   ❌ Health check failed"
    exit 1
fi

if curl -s -f http://localhost:$PORT/ > /dev/null; then
    echo "   ✅ Main endpoint working"
else
    echo "   ❌ Main endpoint failed"
    exit 1
fi

# Step 5: Cleanup
echo ""
echo "5. 🧹 Cleaning up..."
docker stop $CONTAINER_NAME
docker rm $CONTAINER_NAME

echo ""
echo "🎉 ALL TESTS PASSED!"
echo "✅ Build: Successful"
echo "✅ Tests: Passed"
echo "✅ Docker: Image built and tested"
echo "✅ Deployment: Ready"