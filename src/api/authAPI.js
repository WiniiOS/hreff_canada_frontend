import axiosClient from './axiosClient';

export const authAPI = {
  // Connexion
  login: async (email, password) => {
    return axiosClient.post('/auth/login', { email, password });
  },

  // Inscription
  register: async (userData) => {
    return axiosClient.post('/auth/register', userData);
  },

  // Mot de passe oublié
  forgotPassword: async (email) => {
    return axiosClient.post('/auth/forgot-password', { email });
  },

  // Réinitialisation mot de passe
  resetPassword: async (token, newPassword) => {
    return axiosClient.post('/auth/reset-password', { token, newPassword });
  },

  // Récupérer profil utilisateur
  getProfile: async () => {
    return axiosClient.get('/auth/me');
  },

  // Déconnexion
  logout: async () => {
    return axiosClient.post('/auth/logout');
  },

  // Vérifier token
  verifyToken: async () => {
    return axiosClient.get('/auth/verify');
  }
};