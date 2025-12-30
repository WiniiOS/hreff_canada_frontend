import axiosClient from './axiosClient';

export const userAPI = {
  // Récupérer profil complet
  getFullProfile: async () => {
    return axiosClient.get('/users/me/profile');
  },

  // Mettre à jour profil général
  updateGeneralProfile: async (data) => {
    return axiosClient.patch('/users/me/profile/general', data);
  },

  // Mettre à jour type utilisateur
  updateUserType: async (userType) => {
    return axiosClient.patch('/users/me/profile/type', { userType });
  },

  // Supprimer compte
  deleteAccount: async () => {
    return axiosClient.delete('/users/me');
  }
};