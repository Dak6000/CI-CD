#!/bin/bash

echo "🧪 Testing Docker locally..."

cd app

# Build
docker build -t demo-app:test .

# Run
docker run -d -p 3000:3000 --name demo-app-test demo-app:test

# Wait
sleep 5

# Test
curl -f http://localhost:3000/health || echo "❌ Health check failed"

# Cleanup
docker stop demo-app-test
docker rm demo-app-test

echo "✅ Local test completed"