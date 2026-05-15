import axiosClient from './axiosClient';

export const authAPI = {
  // Connexion
  login: async (email, password) => {
    return axiosClient.post('/auth/login', { email, password });
  },

  // Inscription
  register: async (userData) => {
    // Envoyer TOUS les champs requis par l'API
    const payload = {
      email: userData.email,
      password: userData.password,
      confirmPassword: userData.confirmPassword,
      userType: userData.userType,
      birthYear: parseInt(userData.birthYear),
      gender: userData.gender,
      maritalStatus: userData.maritalStatus,
      country: userData.country
    };
    
    console.log('📤 Register payload (final):', payload);
    
    return axiosClient.post('/auth/register', payload);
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