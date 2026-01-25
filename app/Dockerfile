# Multi-stage build pour une image plus petite
FROM node:18-alpine AS builder

# Installer les outils nécessaires pour certaines dépendances natives
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copier les fichiers de dépendances
COPY package*.json ./

# Installer toutes les dépendances (développement aussi)
RUN npm ci

# Copier le code source
COPY . .

# Exécuter les tests dans l'étape de build
RUN npm test

# Builder si nécessaire (pour TypeScript, etc.)
# RUN npm run build

# Étape de production
FROM node:18-alpine

WORKDIR /app

# Copier les dépendances de production depuis builder
COPY --from=builder /app/node_modules ./node_modules

# Copier le code source (sans les fichiers de développement)
COPY src ./src
COPY package.json .

# Créer un utilisateur non-root
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app

USER nodejs

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000

CMD ["node", "src/index.js"]