import axiosClient from './axiosClient';

export const paymentAPI = {
  // Récupérer offres
  getCreditOffers: async () => {
    return axiosClient.get('/payments/offers');
  },

  // Créer commande
  createPaymentOrder: async (offerId) => {
    return axiosClient.post('/payments/create-order', { offerId });
  },

  // Vérifier statut
  checkPaymentStatus: async (orderId) => {
    return axiosClient.get(`/payments/orders/${orderId}/status`);
  },

  // Simuler paiement (dev)
  simulatePayment: async (offerId) => {
    return axiosClient.post('/payments/simulate', { offerId });
  }
};