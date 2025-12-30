import axiosClient from './axiosClient';

export const creditAPI = {
  // Récupérer solde
  getBalance: async () => {
    return axiosClient.get('/credits/me');
  },

  // Historique transactions
  getTransactionHistory: async (page = 1, limit = 20) => {
    return axiosClient.get(`/credits/transactions?page=${page}&limit=${limit}`);
  }
};