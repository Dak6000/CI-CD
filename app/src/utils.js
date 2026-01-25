/**
 * Fonctions utilitaires pour l'application DevOps
 */

/**
 * Génère un message de bienvenue personnalisé
 * @param {string} name - Nom de l'utilisateur
 * @returns {string} Message de bienvenue
 */
function genererMessageBienvenue(name) {
    return `Bienvenue dans l'application DevOps CI/CD, ${name || 'visiteur'}!`;
  }
  
  /**
   * Vérifie si un port est valide
   * @param {number|string} port - Port à vérifier
   * @returns {boolean} True si le port est valide
   */
  function estPortValide(port) {
    const portNumber = parseInt(port);
    return !isNaN(portNumber) && portNumber > 0 && portNumber <= 65535;
  }
  
  /**
   * Obtient la version actuelle de l'application
   * @returns {string} Version de l'application
   */
  function obtenirVersion() {
    return process.env.APP_VERSION || '1.0.0';
  }
  
  /**
   * Formate la date actuelle
   * @returns {string} Date formatée
   */
  function obtenirDateFormatee() {
    return new Date().toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  module.exports = {
    genererMessageBienvenue,
    estPortValide,
    obtenirVersion,
    obtenirDateFormatee
  };