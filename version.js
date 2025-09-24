// version.js - Gestion du versionnage et des mises à jour
const APP_VERSION = '3.0.0';
const VERSION_KEY = 'rapports-app-version';

class UpdateManager {
  constructor() {
    this.newWorker = null;
    this.updateAvailable = false;
    this.init();
  }

  init() {
    this.checkVersion();
    this.setupServiceWorker();
    this.setupPeriodicCheck();
  }

  // Vérifier la version actuelle
  checkVersion() {
    const currentVersion = localStorage.getItem(VERSION_KEY);
    
    if (!currentVersion) {
      // Première visite
      localStorage.setItem(VERSION_KEY, APP_VERSION);
      console.log('🚀 Première installation - Version:', APP_VERSION);
      this.showWelcomeMessage();
    } else if (currentVersion !== APP_VERSION) {
      // Nouvelle version détectée
      console.log('🎉 Mise à jour détectée:', currentVersion, '→', APP_VERSION);
      this.showUpdateWelcome(currentVersion, APP_VERSION);
      localStorage.setItem(VERSION_KEY, APP_VERSION);
    } else {
      console.log('✅ Version à jour:', APP_VERSION);
    }
  }

  // Configurer le Service Worker
  setupServiceWorker() {
    if ('serviceWorker' in navigator) {
      // Enregistrer le Service Worker
      navigator.serviceWorker.register('./sw.js')
        .then((registration) => {
          console.log('✅ Service Worker enregistré:', registration.scope);

          // Écouter les mises à jour
          registration.addEventListener('updatefound', () => {
            this.newWorker = registration.installing;
            console.log('🔄 Nouveau Service Worker trouvé');

            this.newWorker.addEventListener('statechange', () => {
              if (this.newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                this.updateAvailable = true;
                this.showUpdateNotification();
              }
            });
          });

          // Vérifier s'il y a une mise à jour en attente
          if (registration.waiting) {
            this.newWorker = registration.waiting;
            this.updateAvailable = true;
            this.showUpdateNotification();
          }
        })
        .catch((error) => {
          console.error('❌ Erreur Service Worker:', error);
        });

      // Écouter les changements de contrôle
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('🔄 Nouveau Service Worker prenant le contrôle');
        this.showReloadMessage();
      });
    }
  }

  // Vérification périodique des mises à jour
  setupPeriodicCheck() {
    // Vérifier toutes les heures
    setInterval(() => {
      this.checkForUpdates();
    }, 60 * 60 * 1000);

    // Vérifier aussi quand la page devient visible
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        this.checkForUpdates();
      }
    });
  }

  // Vérifier manuellement les mises à jour
  checkForUpdates() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then((registration) => {
          return registration.update();
        })
        .then(() => {
          console.log('🔍 Vérification des mises à jour effectuée');
        })
        .catch((error) => {
          console.error('❌ Erreur vérification mise à jour:', error);
        });
    }
  }

  // Forcer la mise à jour
  forceUpdate() {
    if (this.newWorker) {
      this.newWorker.postMessage({ type: 'SKIP_WAITING' });
      
      // Forcer le rechargement après 1 seconde
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } else {
      window.location.reload();
    }
  }

  // Afficher la notification de mise à jour
  showUpdateNotification() {
    const notification = document.getElementById('update-notification');
    if (notification) {
      notification.classList.add('show');
      
      // Ajouter l'événement sur le bouton
      const updateBtn = document.getElementById('update-btn');
      if (updateBtn) {
        updateBtn.onclick = () => this.forceUpdate();
      }

      // Auto-masquage après 30 secondes
      setTimeout(() => {
        if (notification.classList.contains('show')) {
          notification.classList.remove('show');
        }
      }, 30000);
    }
  }

  // Message de bienvenue pour nouvelle version
  showUpdateWelcome(oldVersion, newVersion) {
    const newFeatures = [
      '🎯 Sauvegarde automatique des données',
      '👀 Prévisualisation en direct du PDF',
      '📁 Gestionnaire de fichiers intégré',
      '📱 Interface responsive améliorée',
      '⚡ Performances optimisées'
    ];

    const message = `🎉 Version ${newVersion} installée !\n\nNouvelles fonctionnalités :\n${newFeatures.join('\n')}\n\nCliquez sur OK pour découvrir les améliorations.`;
    
    if (confirm(message)) {
      // Rediriger vers la page d'accueil
      window.location.href = 'index.html';
    }
  }

  // Message de bienvenue initial
  showWelcomeMessage() {
    const features = [
      '📊 Générateur de rapports de répétition',
      '💾 Sauvegarde automatique',
      '📄 Export PDF professionnel',
      '📱 Utilisation hors ligne',
      '🔔 Notifications de mise à jour'
    ];

    console.log('Bienvenue dans l\'application Rapports de Répétition !');
  }

  // Message de rechargement
  showReloadMessage() {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: #28a745;
      color: white;
      padding: 15px 20px;
      border-radius: 5px;
      z-index: 10000;
      font-weight: bold;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    notification.textContent = '✅ Application mise à jour ! Rechargement...';
    document.body.appendChild(notification);

    setTimeout(() => {
      document.body.removeChild(notification);
    }, 3000);
  }
}

// Initialiser le gestionnaire de mises à jour
const updateManager = new UpdateManager();

// Exposer pour un usage global
window.updateManager = updateManager;

// Fonction pour vérifier manuellement les mises à jour
window.checkForUpdates = () => {
  updateManager.checkForUpdates();
};

console.log('🔧 Gestionnaire de mises à jour initialisé v' + APP_VERSION);