import axiosClient from './axiosClient';

export const searchAPI = {
  // Recherche avec filtres
  searchProfiles: async (filters) => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          value.forEach(v => params.append(key, v));
        } else {
          params.append(key, value.toString());
        }
      }
    });

    return axiosClient.get(`/search?${params.toString()}`);
  },

  // Récupérer un profil aléatoire
  getRandomProfile: async () => {
    return axiosClient.get('/search/random');
  },

  // Récupérer critères de recherche
  getSearchCriteria: async () => {
    return {
      cities: ['Yaoundé', 'Douala', 'Bafoussam', 'Garoua', 'Maroua'],
      educationLevels: ['BAC+2', 'BAC+3', 'BAC+4', 'BAC+5', 'BAC+7'],
      financingPercentages: ['100%', '50%']
    };
  }
};