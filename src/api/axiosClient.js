import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api/v1';

const axiosClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur pour gérer les réponses
axiosClient.interceptors.response.use(
  (response) => {
    // Votre API retourne { data: {...}, timestamp, path }
    if (response.data && response.data.data) {
      return response.data.data;
    }
    return response.data;
  },
  (error) => {
    // Extraction complète du message d'erreur
    let errorMessage = 'Une erreur est survenue';
    
    if (error.response) {
      const responseData = error.response.data;
      console.error('Full error response:', responseData); // Pour déboguer
      
      if (responseData) {
        // Chercher le message d'erreur dans différents formats
        if (typeof responseData === 'string') {
          errorMessage = responseData;
        } else if (responseData.message) {
          errorMessage = responseData.message;
        } else if (responseData.error) {
          errorMessage = responseData.error;
        } else if (responseData.data?.message) {
          errorMessage = responseData.data.message;
        } else if (responseData.errors && Array.isArray(responseData.errors)) {
          errorMessage = responseData.errors.map(e => e.message || e).join(', ');
        } else if (typeof responseData === 'object') {
          // Essayer de récupérer la première propriété qui pourrait être un message
          const firstKey = Object.keys(responseData)[0];
          if (firstKey && typeof responseData[firstKey] === 'string') {
            errorMessage = responseData[firstKey];
          } else {
            errorMessage = JSON.stringify(responseData);
          }
        }
      }
      
      // Messages d'erreur spécifiques selon le code HTTP
      if (error.response.status === 400) {
        if (errorMessage.includes('password') || errorMessage.includes('mot de passe')) {
          errorMessage = 'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial (@$!%*?&)';
        } else if (errorMessage.includes('email')) {
          errorMessage = 'Cette adresse email est déjà utilisée ou invalide';
        } else {
          errorMessage = `Erreur: ${errorMessage}`;
        }
      } else if (error.response.status === 401) {
        errorMessage = 'Email ou mot de passe incorrect';
        localStorage.removeItem('access_token');
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      } else if (error.response.status === 409) {
        errorMessage = 'Cet email est déjà utilisé';
      }
      
    } else if (error.request) {
      errorMessage = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    const customError = new Error(errorMessage);
    customError.originalError = error;
    customError.status = error.response?.status;
    return Promise.reject(customError);
  }
);

export default axiosClient;