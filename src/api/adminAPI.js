import axios from 'axios';
import { authAPI } from './authAPI';

// Configuration de l'instance axios pour les requêtes admin
const adminAPI = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token d'authentification
adminAPI.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs
adminAPI.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      // Essaye de rafraîchir le token
      try {
        const refreshToken = localStorage.getItem('adminRefreshToken');
        const response = await authAPI.refreshToken(refreshToken);
        
        if (response.data.accessToken) {
          localStorage.setItem('adminToken', response.data.accessToken);
          originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
          return adminAPI(originalRequest);
        }
      } catch (refreshError) {
        // Redirige vers la page de login admin
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminRefreshToken');
        window.location.href = '/admin/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// Fonctions pour l'authentification admin
export const adminAuth = {
  // Connexion administrateur
  login: async (email, password) => {
    try {
      const response = await adminAPI.post('/admin/auth/login', {
        email,
        password,
      });
      
      if (response.data.accessToken) {
        localStorage.setItem('adminToken', response.data.accessToken);
        localStorage.setItem('adminRefreshToken', response.data.refreshToken);
        localStorage.setItem('adminUser', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de connexion' };
    }
  },

  // Récupérer le profil admin
  getProfile: async () => {
    try {
      const response = await adminAPI.get('/admin/auth/me');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération du profil' };
    }
  },

  // Déconnexion
  logout: () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminRefreshToken');
    localStorage.removeItem('adminUser');
  },

  // Vérifier si admin est connecté
  isAuthenticated: () => {
    const token = localStorage.getItem('adminToken');
    if (!token) return false;
    
    // Vérifier l'expiration du token
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp > Date.now() / 1000;
    } catch {
      return false;
    }
  },
};

// Fonctions pour la gestion des utilisateurs
export const userManagement = {
  // Récupérer la liste des utilisateurs avec filtres
  getUsers: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = `/admin/users${queryString ? `?${queryString}` : ''}`;
      const response = await adminAPI.get(url);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des utilisateurs' };
    }
  },

  // Récupérer les détails d'un utilisateur
  getUserDetails: async (userId) => {
    try {
      const response = await adminAPI.get(`/admin/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des détails utilisateur' };
    }
  },

  // Mettre à jour un utilisateur
  updateUser: async (userId, userData) => {
    try {
      const response = await adminAPI.patch(`/admin/users/${userId}`, userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de mise à jour utilisateur' };
    }
  },

  // Supprimer un utilisateur
  deleteUser: async (userId) => {
    try {
      await adminAPI.delete(`/admin/users/${userId}`);
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de suppression utilisateur' };
    }
  },

  // Suspendre un utilisateur
  suspendUser: async (userId, reason) => {
    try {
      const response = await adminAPI.post(`/admin/users/${userId}/suspend`, { reason });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de suspension utilisateur' };
    }
  },

  // Activer un utilisateur
  activateUser: async (userId) => {
    try {
      const response = await adminAPI.post(`/admin/users/${userId}/activate`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur d\'activation utilisateur' };
    }
  },

  // Ajuster les crédits d'un utilisateur
  adjustCredits: async (userId, amount, reason) => {
    try {
      const response = await adminAPI.post(`/admin/users/${userId}/credits/adjust`, {
        amount,
        reason,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur d\'ajustement des crédits' };
    }
  },

  // Rechercher des utilisateurs
  searchUsers: async (query, filters = {}) => {
    try {
      const response = await adminAPI.get('/admin/users/search', {
        params: { query, ...filters },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de recherche utilisateur' };
    }
  },

  // Exporter les utilisateurs
  exportUsers: async (format = 'csv', filters = {}) => {
    try {
      const response = await adminAPI.get('/admin/users/export', {
        params: { format, ...filters },
        responseType: 'blob',
      });
      
      // Créer et télécharger le fichier
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `users_export_${new Date().toISOString().split('T')[0]}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Erreur d\'exportation' };
    }
  },
};

// Fonctions pour la vérification des profils
export const verificationManagement = {
  // Récupérer les demandes de vérification
  getVerificationRequests: async (status = 'PENDING') => {
    try {
      const response = await adminAPI.get('/admin/verification-requests', {
        params: { status },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des demandes de vérification' };
    }
  },

  // Vérifier un profil
  verifyProfile: async (userId, status, reason = '') => {
    try {
      const response = await adminAPI.post(`/admin/profiles/${userId}/verify`, {
        status,
        reason,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de vérification du profil' };
    }
  },

  // Demander des compléments pour la vérification
  requestMoreInfo: async (userId, notes) => {
    try {
      const response = await adminAPI.post(`/admin/profiles/${userId}/request-info`, {
        notes,
        status: 'NEEDS_INFO',
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de demande d\'informations complémentaires' };
    }
  },

  // Télécharger les documents justificatifs
  downloadDocuments: async (userId) => {
    try {
      const response = await adminAPI.get(`/admin/users/${userId}/documents`, {
        responseType: 'blob',
      });
      
      // Créer et télécharger le fichier zip
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `documents_${userId}_${new Date().toISOString().split('T')[0]}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de téléchargement des documents' };
    }
  },
};

// Fonctions pour la gestion des signalements
export const reportsManagement = {
  // Récupérer la liste des signalements
  getReports: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = `/admin/reports${queryString ? `?${queryString}` : ''}`;
      const response = await adminAPI.get(url);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des signalements' };
    }
  },

  // Récupérer les détails d'un signalement
  getReportDetails: async (reportId) => {
    try {
      const response = await adminAPI.get(`/admin/reports/${reportId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des détails du signalement' };
    }
  },

  // Mettre à jour le statut d'un signalement
  updateReportStatus: async (reportId, status, adminNotes = '') => {
    try {
      const response = await adminAPI.patch(`/admin/reports/${reportId}/status`, {
        status,
        adminNotes,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de mise à jour du signalement' };
    }
  },

  // Résoudre un signalement
  resolveReport: async (reportId, action, notes = '') => {
    try {
      const response = await adminAPI.post(`/admin/reports/${reportId}/resolve`, {
        action,
        notes,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de résolution du signalement' };
    }
  },

  // Archiver un signalement
  archiveReport: async (reportId) => {
    try {
      const response = await adminAPI.post(`/admin/reports/${reportId}/archive`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur d\'archivage du signalement' };
    }
  },

  // Récupérer les statistiques des signalements
  getReportStats: async () => {
    try {
      const response = await adminAPI.get('/admin/reports/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des statistiques des signalements' };
    }
  },
};

// Fonctions pour les statistiques et le tableau de bord
export const dashboardStats = {
  // Récupérer les statistiques générales
  getDashboardStats: async () => {
    try {
      const response = await adminAPI.get('/admin/dashboard/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des statistiques du tableau de bord' };
    }
  },

  // Récupérer les statistiques des utilisateurs
  getUserStats: async (period = 'month') => {
    try {
      const response = await adminAPI.get('/admin/stats/users', {
        params: { period },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des statistiques utilisateurs' };
    }
  },

  // Récupérer les statistiques financières
  getFinancialStats: async (startDate, endDate) => {
    try {
      const response = await adminAPI.get('/admin/stats/financial', {
        params: { startDate, endDate },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des statistiques financières' };
    }
  },

  // Récupérer les statistiques des interactions
  getInteractionStats: async () => {
    try {
      const response = await adminAPI.get('/admin/stats/interactions');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des statistiques des interactions' };
    }
  },

  // Récupérer les statistiques des matchs
  getMatchStats: async () => {
    try {
      const response = await adminAPI.get('/admin/stats/matches');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des statistiques des matchs' };
    }
  },

  // Exporter les statistiques
  exportStats: async (type, format = 'csv', params = {}) => {
    try {
      const response = await adminAPI.get(`/admin/stats/export/${type}`, {
        params: { format, ...params },
        responseType: 'blob',
      });
      
      // Créer et télécharger le fichier
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}_stats_${new Date().toISOString().split('T')[0]}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Erreur d\'exportation des statistiques' };
    }
  },
};

// Fonctions pour la gestion des paiements
export const paymentManagement = {
  // Récupérer la liste des paiements
  getPayments: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = `/admin/payments${queryString ? `?${queryString}` : ''}`;
      const response = await adminAPI.get(url);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des paiements' };
    }
  },

  // Récupérer les détails d'un paiement
  getPaymentDetails: async (paymentId) => {
    try {
      const response = await adminAPI.get(`/admin/payments/${paymentId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des détails du paiement' };
    }
  },

  // Mettre à jour le statut d'un paiement
  updatePaymentStatus: async (paymentId, status) => {
    try {
      const response = await adminAPI.patch(`/admin/payments/${paymentId}/status`, {
        status,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de mise à jour du statut du paiement' };
    }
  },

  // Rembourser un paiement
  refundPayment: async (paymentId, amount, reason) => {
    try {
      const response = await adminAPI.post(`/admin/payments/${paymentId}/refund`, {
        amount,
        reason,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de remboursement' };
    }
  },

  // Récupérer les statistiques des paiements
  getPaymentStats: async (period = 'month') => {
    try {
      const response = await adminAPI.get('/admin/payments/stats', {
        params: { period },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des statistiques des paiements' };
    }
  },

  // Exporter les paiements
  exportPayments: async (format = 'csv', filters = {}) => {
    try {
      const response = await adminAPI.get('/admin/payments/export', {
        params: { format, ...filters },
        responseType: 'blob',
      });
      
      // Créer et télécharger le fichier
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `payments_export_${new Date().toISOString().split('T')[0]}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Erreur d\'exportation des paiements' };
    }
  },
};

// Fonctions pour la gestion des matchs et conversations
export const matchManagement = {
  // Récupérer la liste des matchs
  getMatches: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = `/admin/matches${queryString ? `?${queryString}` : ''}`;
      const response = await adminAPI.get(url);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des matchs' };
    }
  },

  // Récupérer les détails d'un match
  getMatchDetails: async (matchId) => {
    try {
      const response = await adminAPI.get(`/admin/matches/${matchId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des détails du match' };
    }
  },

  // Récupérer les messages d'un match
  getMatchMessages: async (matchId, params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = `/admin/matches/${matchId}/messages${queryString ? `?${queryString}` : ''}`;
      const response = await adminAPI.get(url);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des messages' };
    }
  },

  // Fermer un match
  closeMatch: async (matchId, reason) => {
    try {
      const response = await adminAPI.post(`/admin/matches/${matchId}/close`, { reason });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de fermeture du match' };
    }
  },

  // Archiver un match
  archiveMatch: async (matchId) => {
    try {
      const response = await adminAPI.post(`/admin/matches/${matchId}/archive`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur d\'archivage du match' };
    }
  },

  // Restaurer un match
  restoreMatch: async (matchId) => {
    try {
      const response = await adminAPI.post(`/admin/matches/${matchId}/restore`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de restauration du match' };
    }
  },

  // Supprimer un message
  deleteMessage: async (messageId) => {
    try {
      await adminAPI.delete(`/admin/messages/${messageId}`);
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de suppression du message' };
    }
  },

  // Récupérer les statistiques des matchs
  getMatchStats: async () => {
    try {
      const response = await adminAPI.get('/admin/matches/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des statistiques des matchs' };
    }
  },
};

// Fonctions pour les logs et l'audit
export const logsManagement = {
  // Récupérer les logs de modération
  getModerationLogs: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = `/admin/logs/moderation${queryString ? `?${queryString}` : ''}`;
      const response = await adminAPI.get(url);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des logs de modération' };
    }
  },

  // Récupérer les logs d'activité
  getActivityLogs: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = `/admin/logs/activity${queryString ? `?${queryString}` : ''}`;
      const response = await adminAPI.get(url);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des logs d\'activité' };
    }
  },

  // Récupérer les logs de sécurité
  getSecurityLogs: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = `/admin/logs/security${queryString ? `?${queryString}` : ''}`;
      const response = await adminAPI.get(url);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des logs de sécurité' };
    }
  },

  // Récupérer les logs de paiement
  getPaymentLogs: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = `/admin/logs/payments${queryString ? `?${queryString}` : ''}`;
      const response = await adminAPI.get(url);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des logs de paiement' };
    }
  },

  // Exporter les logs
  exportLogs: async (type, format = 'csv', params = {}) => {
    try {
      const response = await adminAPI.get(`/admin/logs/export/${type}`, {
        params: { format, ...params },
        responseType: 'blob',
      });
      
      // Créer et télécharger le fichier
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}_logs_${new Date().toISOString().split('T')[0]}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Erreur d\'exportation des logs' };
    }
  },
};

// Fonctions pour les paramètres système
export const systemSettings = {
  // Récupérer les paramètres
  getSettings: async () => {
    try {
      const response = await adminAPI.get('/admin/settings');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des paramètres' };
    }
  },

  // Mettre à jour les paramètres
  updateSettings: async (settings) => {
    try {
      const response = await adminAPI.put('/admin/settings', settings);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de mise à jour des paramètres' };
    }
  },

  // Récupérer les paramètres de monétisation
  getMonetizationSettings: async () => {
    try {
      const response = await adminAPI.get('/admin/settings/monetization');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des paramètres de monétisation' };
    }
  },

  // Mettre à jour les paramètres de monétisation
  updateMonetizationSettings: async (settings) => {
    try {
      const response = await adminAPI.put('/admin/settings/monetization', settings);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de mise à jour des paramètres de monétisation' };
    }
  },

  // Récupérer les paramètres de notification
  getNotificationSettings: async () => {
    try {
      const response = await adminAPI.get('/admin/settings/notifications');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des paramètres de notification' };
    }
  },

  // Mettre à jour les paramètres de notification
  updateNotificationSettings: async (settings) => {
    try {
      const response = await adminAPI.put('/admin/settings/notifications', settings);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de mise à jour des paramètres de notification' };
    }
  },

  // Tester les notifications
  testNotification: async (type) => {
    try {
      const response = await adminAPI.post('/admin/settings/notifications/test', { type });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de test de notification' };
    }
  },
};

// Fonctions pour la maintenance système
export const systemMaintenance = {
  // Sauvegarder la base de données
  backupDatabase: async () => {
    try {
      const response = await adminAPI.get('/admin/maintenance/backup', {
        responseType: 'blob',
      });
      
      // Créer et télécharger le fichier de sauvegarde
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `backup_${new Date().toISOString().replace(/[:.]/g, '-')}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de sauvegarde' };
    }
  },

  // Vérifier l'intégrité du système
  checkSystemHealth: async () => {
    try {
      const response = await adminAPI.get('/admin/maintenance/health');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de vérification de la santé du système' };
    }
  },

  // Nettoyer le cache
  clearCache: async () => {
    try {
      const response = await adminAPI.post('/admin/maintenance/clear-cache');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de nettoyage du cache' };
    }
  },

  // Réindexer la base de données
  reindexDatabase: async () => {
    try {
      const response = await adminAPI.post('/admin/maintenance/reindex');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de réindexation' };
    }
  },

  // Exécuter une tâche de maintenance
  runMaintenanceTask: async (task) => {
    try {
      const response = await adminAPI.post('/admin/maintenance/tasks/run', { task });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur d\'exécution de la tâche de maintenance' };
    }
  },

  // Récupérer les tâches de maintenance planifiées
  getScheduledTasks: async () => {
    try {
      const response = await adminAPI.get('/admin/maintenance/tasks');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des tâches planifiées' };
    }
  },

  // Mettre à jour une tâche de maintenance
  updateScheduledTask: async (taskId, schedule) => {
    try {
      const response = await adminAPI.put(`/admin/maintenance/tasks/${taskId}`, schedule);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de mise à jour de la tâche planifiée' };
    }
  },
};

// Fonctions pour la gestion des administrateurs
export const adminManagement = {
  // Récupérer la liste des administrateurs
  getAdmins: async () => {
    try {
      const response = await adminAPI.get('/admin/admins');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des administrateurs' };
    }
  },

  // Créer un nouvel administrateur
  createAdmin: async (adminData) => {
    try {
      const response = await adminAPI.post('/admin/admins', adminData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de création d\'administrateur' };
    }
  },

  // Mettre à jour un administrateur
  updateAdmin: async (adminId, adminData) => {
    try {
      const response = await adminAPI.put(`/admin/admins/${adminId}`, adminData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de mise à jour d\'administrateur' };
    }
  },

  // Supprimer un administrateur
  deleteAdmin: async (adminId) => {
    try {
      await adminAPI.delete(`/admin/admins/${adminId}`);
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de suppression d\'administrateur' };
    }
  },

  // Changer le mot de passe d'un administrateur
  changeAdminPassword: async (adminId, newPassword) => {
    try {
      const response = await adminAPI.post(`/admin/admins/${adminId}/change-password`, {
        newPassword,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de changement de mot de passe' };
    }
  },

  // Activer/désactiver un administrateur
  toggleAdminStatus: async (adminId, active) => {
    try {
      const response = await adminAPI.patch(`/admin/admins/${adminId}/status`, { active });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de changement de statut d\'administrateur' };
    }
  },

  // Récupérer les permissions d'un administrateur
  getAdminPermissions: async (adminId) => {
    try {
      const response = await adminAPI.get(`/admin/admins/${adminId}/permissions`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de récupération des permissions' };
    }
  },

  // Mettre à jour les permissions d'un administrateur
  updateAdminPermissions: async (adminId, permissions) => {
    try {
      const response = await adminAPI.put(`/admin/admins/${adminId}/permissions`, permissions);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de mise à jour des permissions' };
    }
  },
};

// Fonctions utilitaires
export const adminUtils = {
  // Vérifier les mises à jour
  checkForUpdates: async () => {
    try {
      const response = await adminAPI.get('/admin/utils/updates');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de vérification des mises à jour' };
    }
  },

  // Envoyer un message système
  sendSystemMessage: async (userId, subject, message) => {
    try {
      const response = await adminAPI.post('/admin/utils/system-message', {
        userId,
        subject,
        message,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur d\'envoi de message système' };
    }
  },

  // Envoyer une notification globale
  sendGlobalNotification: async (title, message, type = 'INFO') => {
    try {
      const response = await adminAPI.post('/admin/utils/global-notification', {
        title,
        message,
        type,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur d\'envoi de notification globale' };
    }
  },

  // Exécuter une requête SQL (seulement pour super admin)
  executeSQL: async (query) => {
    try {
      const response = await adminAPI.post('/admin/utils/execute-sql', { query });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur d\'exécution SQL' };
    }
  },

  // Générer un rapport personnalisé
  generateCustomReport: async (reportConfig) => {
    try {
      const response = await adminAPI.post('/admin/utils/generate-report', reportConfig, {
        responseType: 'blob',
      });
      
      // Créer et télécharger le rapport
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `custom_report_${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      return { success: true };
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de génération de rapport' };
    }
  },

  // Importer des données
  importData: async (type, file, options = {}) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);
      
      if (options) {
        Object.keys(options).forEach(key => {
          formData.append(key, options[key]);
        });
      }
      
      const response = await adminAPI.post('/admin/utils/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur d\'importation des données' };
    }
  },

  // Valider l'intégrité des données
  validateDataIntegrity: async () => {
    try {
      const response = await adminAPI.get('/admin/utils/validate-data');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Erreur de validation des données' };
    }
  },
};

// Fonction utilitaire pour tester la connexion API
const testConnection = async () => {
  try {
    await adminAPI.get('/admin/health');
    return { connected: true };
  } catch (error) {
    return { connected: false, error: error.message };
  }
};

// Création de l'objet à exporter
const adminAPIService = {
  adminAuth,
  userManagement,
  verificationManagement,
  reportsManagement,
  dashboardStats,
  paymentManagement,
  matchManagement,
  logsManagement,
  systemSettings,
  systemMaintenance,
  adminManagement,
  adminUtils,
  testConnection,
};

// Export par défaut de l'objet nommé
export default adminAPIService;