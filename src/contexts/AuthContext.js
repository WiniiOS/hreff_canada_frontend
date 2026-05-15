import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { authAPI, userAPI } from '../api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Extraire le message d'erreur de manière robuste
  const extractErrorMessage = useCallback((error) => {
    if (!error) return 'Une erreur est survenue';
    if (typeof error === 'string') return error;
    if (error.message) return error.message;
    if (error.error) return error.error;
    return 'Une erreur est survenue';
  }, []);

  // Charger l'utilisateur
  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setLoading(false);
      return null;
    }

    try {
      const userData = await authAPI.getProfile();
      setUser(userData);
      setError(null);
      return userData;
    } catch (err) {
      console.error('Erreur lors du chargement du profil:', err);
      localStorage.removeItem('access_token');
      setUser(null);
      setError(extractErrorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  }, [extractErrorMessage]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // Connexion
  const login = useCallback(async (email, password) => {
    try {
      const response = await authAPI.login(email, password);
      // Pas de nested "data" car l'intercepteur l'a déjà extrait
      const { user: userData, token } = response;
      
      if (token && userData) {
        localStorage.setItem('access_token', token);
        setUser(userData);
        setError(null);
        return { success: true };
      } else {
        throw new Error('Token ou utilisateur non reçu du serveur');
      }
    } catch (err) {
      const errorMessage = extractErrorMessage(err);
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, [extractErrorMessage]);

  // Inscription
// Dans AuthContext.js, modifiez la fonction register
// Inscription avec gestion correcte de la réponse
const register = useCallback(async (userData) => {
  console.log('📝 Register attempt with:', userData);
  
  try {
    const response = await authAPI.register(userData);
    console.log('✅ Register raw response:', response);
    
    // La réponse peut être soit l'utilisateur directement, soit { user, token }
    let userDataResponse, token;
    
    if (response.token) {
      // Format { user: {...}, token: "..." }
      userDataResponse = response.user;
      token = response.token;
    } else if (response.id) {
      // Format direct de l'utilisateur (sans token séparé)
      userDataResponse = response;
      token = null; // Peut-être que le token est dans les headers?
    } else {
      userDataResponse = response;
      token = response.token;
    }
    
    if (userDataResponse) {
      // Si un token est présent, le stocker
      if (token) {
        localStorage.setItem('access_token', token);
      }
      setUser(userDataResponse);
      setError(null);
      return { success: true };
    } else {
      console.error('❌ Invalid response structure:', response);
      throw new Error('Format de réponse invalide');
    }
  } catch (err) {
    console.error('❌ Register error details:', err);
    const errorMessage = extractErrorMessage(err);
    setError(errorMessage);
    return { success: false, error: errorMessage };
  }
}, [extractErrorMessage]);

  // Déconnexion
  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      console.warn('Erreur lors de la déconnexion:', err);
    } finally {
      localStorage.removeItem('access_token');
      setUser(null);
      setError(null);
    }
  }, []);

  // Mise à jour du profil
  const updateProfile = useCallback(async (data) => {
    try {
      const updatedUser = await userAPI.updateGeneralProfile(data);
      setUser(prev => ({ ...prev, ...updatedUser }));
      setError(null);
      return { success: true };
    } catch (err) {
      const errorMessage = extractErrorMessage(err);
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, [extractErrorMessage]);

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    updateProfile,
    refetchUser: loadUser,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};