// Variables globales
let currentPipeline = null;
let pipelineInterval = null;

// Initialisation du dashboard
document.addEventListener('DOMContentLoaded', function() {
    console.log('Dashboard CI/CD initialisé');
    
    // Charger les données initiales
    loadHealthStatus();
    loadCICDSteps();
    loadSystemInfo();
    
    // Configurer le rafraîchissement automatique
    startAutoRefresh();
    
    // Simuler le statut initial
    updateStatusBadge('healthy');
});

// Charger le statut de santé
async function loadHealthStatus() {
    try {
        const response = await fetch('/api/sante');
        if (response.ok) {
            const data = await response.json();
            document.getElementById('healthStatus').textContent = 'OK';
            updateStatusBadge('healthy');
            
            // Mettre à jour l'uptime
            if (data.uptime) {
                document.getElementById('uptime').textContent = formatUptime(data.uptime);
            }
        } else {
            document.getElementById('healthStatus').textContent = 'ERREUR';
            updateStatusBadge('unhealthy');
        }
    } catch (error) {
        console.error('Erreur de chargement du statut:', error);
        document.getElementById('healthStatus').textContent = 'HORS LIGNE';
        updateStatusBadge('unhealthy');
    }
}

// Charger les étapes CI/CD
async function loadCICDSteps() {
    try {
        const response = await fetch('/api/ci-cd-steps');
        if (response.ok) {
            const data = await response.json();
            renderPipelineSteps('github', data.githubActions);
            renderPipelineSteps('circleci', data.circleCI);
            renderPipelinePhases(data.pipelinePhases);
        }
    } catch (error) {
        console.error('Erreur de chargement des étapes CI/CD:', error);
        showError('Impossible de charger les étapes CI/CD');
    }
}

// Charger les informations système
async function loadSystemInfo() {
    try {
        const response = await fetch('/api/info');
        if (response.ok) {
            const data = await response.json();
            document.getElementById('appVersion').textContent = data.version;
            document.getElementById('environment').textContent = data.environnement;
            document.getElementById('nodeVersion').textContent = data.nodeVersion;
        }
        
        // Charger le statut
        const statusResponse = await fetch('/api/status');
        if (statusResponse.ok) {
            const statusData = await statusResponse.json();
            document.getElementById('lastDeployed').textContent = statusData.lastDeployed;
        }
    } catch (error) {
        console.error('Erreur de chargement des infos système:', error);
    }
}

// Afficher les étapes d'un pipeline
function renderPipelineSteps(pipelineType, steps) {
    const container = document.getElementById(`${pipelineType}Steps`);
    if (!container) return;
    
    container.innerHTML = '';
    
    steps.forEach(step => {
        const stepElement = document.createElement('div');
        stepElement.className = 'step pending';
        stepElement.id = `${pipelineType}-step-${step.id}`;
        stepElement.innerHTML = `
            <div class="step-icon pending">
                <i class="fas fa-clock"></i>
            </div>
            <div class="step-content">
                <div class="step-name">${step.name}</div>
                <div class="step-desc">${step.description}</div>
            </div>
            <div class="step-status"></div>
        `;
        container.appendChild(stepElement);
    });
}

// Afficher les phases du pipeline
function renderPipelinePhases(phases) {
    phases.forEach(phase => {
        const phaseCard = document.getElementById(`phase-${phase.phase.toLowerCase().split(' ')[0]}`);
        if (phaseCard) {
            const stepsList = phaseCard.querySelector('.phase-steps');
            stepsList.innerHTML = '';
            
            phase.steps.forEach(step => {
                const li = document.createElement('li');
                li.textContent = step;
                stepsList.appendChild(li);
            });
        }
    });
}

// Simuler l'exécution d'un pipeline
function simulatePipeline(pipelineType) {
    if (currentPipeline) {
        alert('Un pipeline est déjà en cours d\'exécution!');
        return;
    }
    
    currentPipeline = pipelineType;
    const steps = document.querySelectorAll(`#${pipelineType}Steps .step`);
    
    // Réinitialiser tous les steps
    steps.forEach(step => {
        step.className = 'step pending';
        const icon = step.querySelector('.step-icon');
        icon.className = 'step-icon pending';
        icon.innerHTML = '<i class="fas fa-clock"></i>';
    });
    
    // Exécuter les steps un par un
    executePipelineSteps(pipelineType, steps, 0);
}

// Exécuter les étapes du pipeline séquentiellement
function executePipelineSteps(pipelineType, steps, index) {
    if (index >= steps.length) {
        // Pipeline terminé
        currentPipeline = null;
        
        // Afficher la notification de succès
        showNotification(`Pipeline ${pipelineType.toUpperCase()} exécuté avec succès!`, 'success');
        return;
    }
    
    const step = steps[index];
    const stepId = step.id;
    
    // Marquer l'étape comme active
    step.className = 'step active';
    const icon = step.querySelector('.step-icon');
    icon.className = 'step-icon active';
    icon.innerHTML = '<i class="fas fa-play"></i>';
    
    // Simuler un délai d'exécution (aléatoire entre 0.5s et 2s)
    const delay = 500 + Math.random() * 1500;
    
    setTimeout(() => {
        // Déterminer le succès ou l'échec (90% de succès)
        const success = Math.random() > 0.1;
        
        if (success) {
            step.className = 'step completed';
            icon.className = 'step-icon completed';
            icon.innerHTML = '<i class="fas fa-check"></i>';
        } else {
            step.className = 'step failed';
            icon.className = 'step-icon failed';
            icon.innerHTML = '<i class="fas fa-times"></i>';
            
            // Simuler une réparation automatique après un délai
            setTimeout(() => {
                step.className = 'step completed';
                icon.className = 'step-icon completed';
                icon.innerHTML = '<i class="fas fa-check"></i>';
                
                // Continuer avec l'étape suivante après la réparation
                setTimeout(() => executePipelineSteps(pipelineType, steps, index + 1), 500);
            }, 1000);
            
            return; // Arrêter ici, la réparation continuera
        }
        
        // Passer à l'étape suivante
        executePipelineSteps(pipelineType, steps, index + 1);
    }, delay);
}

// Tester un endpoint API
async function testEndpoint(endpoint) {
    try {
        showResponse('Chargement...');
        
        const response = await fetch(endpoint);
        const data = await response.json();
        
        showResponse(JSON.stringify(data, null, 2));
        
        // Si c'est l'endpoint de santé, mettre à jour le badge
        if (endpoint === '/api/sante') {
            loadHealthStatus();
        }
    } catch (error) {
        showResponse(`Erreur: ${error.message}`);
    }
}

// Tester un endpoint POST
async function testPostEndpoint() {
    try {
        showResponse('Envoi des données...');
        
        const response = await fetch('/api/traitement', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                donnees: 'Données de test du dashboard CI/CD'
            })
        });
        
        const data = await response.json();
        showResponse(JSON.stringify(data, null, 2));
    } catch (error) {
        showResponse(`Erreur: ${error.message}`);
    }
}

// Afficher la réponse API
function showResponse(content) {
    const responseElement = document.getElementById('responseContent');
    responseElement.textContent = content;
    responseElement.scrollTop = 0;
}

// Effacer la réponse
function clearResponse() {
    document.getElementById('responseContent').textContent = 'Aucune réponse encore';
}

// Mettre à jour le badge de statut
function updateStatusBadge(status) {
    const badge = document.getElementById('statusBadge');
    const dot = badge.querySelector('.status-dot');
    const text = badge.querySelector('.status-text');
    
    if (status === 'healthy') {
        dot.className = 'status-dot healthy';
        text.textContent = 'Système Opérationnel';
        badge.style.background = 'rgba(74, 222, 128, 0.1)';
    } else {
        dot.className = 'status-dot unhealthy';
        text.textContent = 'Problèmes Détectés';
        badge.style.background = 'rgba(248, 113, 113, 0.1)';
    }
}

// Formater l'uptime
function formatUptime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    return `${hours}h ${minutes}m ${secs}s`;
}

// Démarrer le rafraîchissement automatique
function startAutoRefresh() {
    // Rafraîchir le statut toutes les 30 secondes
    pipelineInterval = setInterval(() => {
        loadHealthStatus();
        loadSystemInfo();
    }, 30000);
}

// Afficher une notification
function showNotification(message, type = 'info') {
    // Créer l'élément de notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Ajouter au body
    document.body.appendChild(notification);
    
    // Animation d'entrée
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateY(0)';
    }, 10);
    
    // Supprimer après 3 secondes
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(-20px)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Afficher une erreur
function showError(message) {
    showNotification(message, 'error');
}

// Styles pour les notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        display: flex;
        align-items: center;
        gap: 0.75rem;
        z-index: 1000;
        opacity: 0;
        transform: translateY(-20px);
        transition: opacity 0.3s, transform 0.3s;
    }
    
    .notification.success {
        border-left: 4px solid #4ade80;
    }
    
    .notification.error {
        border-left: 4px solid #f87171;
    }
    
    .notification.info {
        border-left: 4px solid #667eea;
    }
    
    .notification i {
        font-size: 1.2rem;
    }
    
    .notification.success i {
        color: #4ade80;
    }
    
    .notification.error i {
        color: #f87171;
    }
    
    .notification.info i {
        color: #667eea;
    }
`;

document.head.appendChild(notificationStyles);