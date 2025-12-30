import axiosClient from './axiosClient';

export const chatAPI = {
  // Récupérer messages d'un match
  getMessages: async (matchId, page = 1, limit = 50) => {
    return axiosClient.get(`/chat/${matchId}/messages?page=${page}&limit=${limit}`);
  },

  // Envoyer un message
  sendMessage: async (matchId, content) => {
    return axiosClient.post(`/chat/${matchId}/messages`, { content });
  },

  // Marquer comme lu
  markAsRead: async (messageIds) => {
    return axiosClient.post('/chat/messages/read', { messageIds });
  },

  // WebSocket connection
  connectWebSocket: (token) => {
    // Implémentation WebSocket
    const socket = new WebSocket(`ws://localhost:3000?token=${token}`);
    
    socket.onopen = () => {
      console.log('WebSocket connecté');
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      // Gérer les messages
    };

    return socket;
  }
};