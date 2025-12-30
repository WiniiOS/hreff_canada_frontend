import axiosClient from './axiosClient';

export const profileAPI = {
  // Mettre à jour profil Principal
  updatePrincipalProfile: async (data) => {
    return axiosClient.patch('/profiles/principal', data);
  },

  // Mettre à jour profil Secondaire
  updateSecondaryProfile: async (data) => {
    return axiosClient.patch('/profiles/secondary', data);
  },

  // Téléverser photos
  uploadPhotos: async (files) => {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    
    return axiosClient.post('/profiles/me/photos', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Téléverser documents
  uploadDocument: async (file, type) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    
    return axiosClient.post('/profiles/me/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Demander vérification
  requestVerification: async () => {
    return axiosClient.post('/profiles/me/request-verification');
  },

  // Récupérer profil simplifié
  getSimplifiedProfile: async (userId) => {
    return axiosClient.get(`/profiles/${userId}/simplified`);
  },

  // Débloquer infos personnelles
  unlockPersonalInfo: async (targetUserId) => {
    return axiosClient.get(`/profiles/${targetUserId}/personal-details`);
  },

  // Débloquer numéro téléphone
  unlockPhoneNumber: async (targetUserId) => {
    return axiosClient.get(`/profiles/${targetUserId}/phone-number`);
  }
};