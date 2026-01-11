const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const {
  genererMessageBienvenue,
  estPortValide,
  obtenirVersion,
  obtenirDateFormatee
} = require('./utils');

// Configuration de l'application
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir les fichiers statiques du frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Route pour la page d'accueil du frontend
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend', 'index.html'));
});

// API Routes
app.get('/api', (req, res) => {
  res.json({
    message: 'API DevOps CI/CD en fonctionnement!',
    version: obtenirVersion(),
    date: obtenirDateFormatee(),
    endpoints: {
      home: '/',
      dashboard: '/dashboard',
      bienvenue: '/api/bienvenue/:nom?',
      sante: '/api/sante',
      info: '/api/info',
      status: '/api/status',
      ciCdSteps: '/api/ci-cd-steps'
    }
  });
});

app.get('/api/bienvenue/:nom?', (req, res) => {
  const nom = req.params.nom || req.query.nom;
  res.json({
    message: genererMessageBienvenue(nom),
    nom: nom || 'non spécifié',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/sante', (req, res) => {
  res.json({
    status: 'OK',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    timestamp: new Date().toISOString()
  });
});

app.get('/api/info', (req, res) => {
  res.json({
    application: 'DevOps CI/CD Demo',
    version: obtenirVersion(),
    nodeVersion: process.version,
    platform: process.platform,
    environnement: process.env.NODE_ENV || 'development',
    port: PORT,
    date: obtenirDateFormatee()
  });
});

app.get('/api/status', (req, res) => {
  res.json({
    status: 'operational',
    service: 'DevOps CI/CD Application',
    lastDeployed: process.env.LAST_DEPLOYED || obtenirDateFormatee(),
    ciCdProviders: ['GitHub Actions', 'CircleCI'],
    features: ['CI/CD Pipeline', 'Docker Integration', 'Automated Testing', 'Frontend Dashboard']
  });
});

// Nouvelle route pour les étapes CI/CD
app.get('/api/ci-cd-steps', (req, res) => {
  const steps = {
    githubActions: [
      { id: 1, name: 'Checkout Code', description: 'Récupération du code depuis GitHub' },
      { id: 2, name: 'Setup Node.js', description: 'Configuration de l\'environnement Node.js' },
      { id: 3, name: 'Install Dependencies', description: 'Installation des dépendances NPM' },
      { id: 4, name: 'Code Validation', description: 'Validation de la structure du code' },
      { id: 5, name: 'Build Application', description: 'Construction de l\'application' },
      { id: 6, name: 'Docker Build', description: 'Construction de l\'image Docker' },
      { id: 7, name: 'Docker Test', description: 'Test du conteneur Docker' },
      { id: 8, name: 'Deploy Simulation', description: 'Simulation du déploiement' }
    ],
    circleCI: [
      { id: 1, name: 'Checkout', description: 'Récupération du code source' },
      { id: 2, name: 'Install Packages', description: 'Installation des dépendances' },
      { id: 3, name: 'Validation', description: 'Validation de la structure' },
      { id: 4, name: 'Tests', description: 'Exécution des tests' },
      { id: 5, name: 'Docker Build', description: 'Construction Docker avec cache' },
      { id: 6, name: 'Deploy Demo', description: 'Démonstration de déploiement' }
    ],
    pipelinePhases: [
      {
        phase: 'Integration Continue (CI)',
        steps: ['Validation du code', 'Exécution des tests', 'Build de l\'application', 'Construction Docker']
      },
      {
        phase: 'Livraison Continue (CD)',
        steps: ['Tests de déploiement', 'Déploiement staging', 'Validation production', 'Déploiement production']
      },
      {
        phase: 'Monitoring',
        steps: ['Vérification santé', 'Logs et métriques', 'Alertes et notifications']
      }
    ]
  };
  
  res.json(steps);
});

// Route pour simuler un traitement
app.post('/api/traitement', (req, res) => {
  const { donnees } = req.body;
  
  if (!donnees) {
    return res.status(400).json({ 
      error: 'Le champ "donnees" est requis' 
    });
  }

  const resultat = {
    message: 'Traitement effectué avec succès',
    donneesRecues: donnees,
    longueur: donnees.length,
    traiteLe: new Date().toISOString(),
    id: Math.random().toString(36).substr(2, 9)
  };

  res.json(resultat);
});

// Route par défaut redirige vers le dashboard
app.get('/', (req, res) => {
  res.redirect('/dashboard');
});

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({
    error: 'Route non trouvée',
    path: req.path,
    method: req.method
  });
});

// Gestion des erreurs globales
app.use((err, req, res, next) => {
  console.error('Erreur:', err);
  res.status(500).json({
    error: 'Erreur interne du serveur',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Une erreur est survenue'
  });
});

// Démarrage du serveur
if (require.main === module) {
  if (!estPortValide(PORT)) {
    console.error(`Port invalide: ${PORT}`);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`
    🚀 Application DevOps CI/CD démarrée!
    
    📍 Port: ${PORT}
    🌍 Environnement: ${process.env.NODE_ENV || 'development'}
    📦 Version: ${obtenirVersion()}
    🕒 Date: ${obtenirDateFormatee()}
    
    🌐 Frontend Dashboard:
       - http://localhost:${PORT} (Dashboard CI/CD)
       - http://localhost:${PORT}/dashboard (Dashboard alternatif)
    
    🔗 Points de terminaison API:
       - http://localhost:${PORT}/api (Documentation API)
       - http://localhost:${PORT}/api/sante (Santé de l'application)
       - http://localhost:${PORT}/api/info (Informations)
       - http://localhost:${PORT}/api/ci-cd-steps (Étapes CI/CD)
    
    📝 Testez l'API avec:
       curl http://localhost:${PORT}/api/sante
       curl http://localhost:${PORT}/api/ci-cd-steps
    `);
  });
}

module.exports = app;