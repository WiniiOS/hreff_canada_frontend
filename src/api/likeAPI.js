import axiosClient from './axiosClient';

export const likeAPI = {
  // Envoyer un like
  sendLike: async (targetUserId) => {
    return axiosClient.post('/likes', { likedUserId: targetUserId });
  },

  // Récupérer likes reçus
  getReceivedLikes: async () => {
    return axiosClient.get('/likes/received');
  },

  // Récupérer likes envoyés
  getSentLikes: async () => {
    return axiosClient.get('/likes/sent');
  }
};