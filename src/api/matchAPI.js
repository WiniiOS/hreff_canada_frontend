import axiosClient from './axiosClient';

export const matchAPI = {
  // Récupérer tous les matches
  getMatches: async () => {
    return axiosClient.get('/matches');
  },

  // Initier un chat
  initiateChat: async (matchId) => {
    return axiosClient.post(`/matches/${matchId}/initiate-chat`);
  },

  // Débloquer infos personnelles
  unlockPersonalInfo: async (matchId) => {
    return axiosClient.post(`/matches/${matchId}/unlock-personal`);
  },

  // Débloquer numéro téléphone
  unlockPhoneNumber: async (matchId) => {
    return axiosClient.post(`/matches/${matchId}/unlock-phone`);
  },

  // Bloquer un match
  blockMatch: async (matchId, reason) => {
    return axiosClient.post(`/matches/${matchId}/block`, { reason });
  }
};