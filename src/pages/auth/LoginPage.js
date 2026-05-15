import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/components.css';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  // Fonction pour extraire proprement le message d'erreur
  const extractErrorMessage = (error) => {
    // Si pas d'erreur
    if (!error) return 'Erreur inconnue';
    
    // Si c'est déjà une chaîne
    if (typeof error === 'string') return error;
    
    // Si c'est un objet avec une propriété message
    if (error?.message) {
      // Vérifier si c'est un message d'erreur API ou un objet complexe
      if (typeof error.message === 'string') {
        return error.message;
      }
    }
    
    // Si c'est un objet avec une propriété error
    if (error?.error) {
      if (typeof error.error === 'string') return error.error;
    }
    
    // Si c'est une réponse axios
    if (error?.response) {
      // Données de l'API
      if (error.response.data) {
        // Si les données sont une chaîne
        if (typeof error.response.data === 'string') {
          return error.response.data;
        }
        // Si les données sont un objet avec un message
        if (typeof error.response.data === 'object') {
          if (error.response.data.message) {
            return error.response.data.message;
          }
          if (error.response.data.error) {
            return error.response.data.error;
          }
        }
      }
      
      // Statut HTTP
      if (error.response.status === 401) {
        return 'Email ou mot de passe incorrect';
      }
      if (error.response.status === 403) {
        return 'Accès refusé';
      }
      if (error.response.status === 404) {
        return 'Service non trouvé';
      }
      if (error.response.status >= 500) {
        return 'Erreur serveur. Veuillez réessayer plus tard';
      }
    }
    
    // Si c'est un objet, éviter d'afficher [object Object]
    if (typeof error === 'object') {
      try {
        // Essayer JSON.stringify pour les objets simples
        const str = JSON.stringify(error);
        if (str !== '{}' && str.length < 100) {
          return str;
        }
      } catch (e) {
        // Ignorer l'erreur de conversion
      }
      
      // Essayer toString()
      if (error.toString && error.toString() !== '[object Object]') {
        return error.toString();
      }
    }
    
    // Message par défaut
    return 'Une erreur est survenue lors de la connexion';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation basique
    if (!email.trim() || !password.trim()) {
      setError('Veuillez remplir tous les champs');
      return;
    }
    
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Veuillez entrer une adresse email valide');
      return;
    }
    
    setError('');
    setLoading(true);

    try {
      const result = await login(email, password);
      
      if (result && result.success) {
        // Redirection avec un petit délai pour une meilleure UX
        setTimeout(() => {
          navigate('/dashboard');
        }, 100);
      } else {
        // Extraire le message d'erreur de la réponse
        const errorMessage = extractErrorMessage(result?.error || result);
        setError(errorMessage);
      }
    } catch (err) {
      // Capturer les erreurs inattendues
      console.error('Login unexpected error:', err);
      const errorMessage = extractErrorMessage(err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Connexion</h2>
            <p>Accédez à votre compte Conjoint de Fait</p>
          </div>

          {/* Affichage sécurisé de l'erreur - Toujours une chaîne */}
          {error && (
            <div className="alert alert-error">
              <div className="alert-content">
                <span className="alert-icon">⚠️</span>
                <div>
                  <strong>Erreur</strong>
                  <p className="error-message">{error}</p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Adresse email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(''); // Effacer l'erreur quand l'utilisateur modifie
                }}
                className="form-control"
                required
                disabled={loading}
                placeholder="exemple@email.com"
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Mot de passe
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                className="form-control"
                required
                disabled={loading}
                placeholder="Votre mot de passe"
                minLength="6"
                autoComplete="current-password"
              />
            </div>

            <div className="form-group">
              <Link to="/forgot-password" className="forgot-password">
                Mot de passe oublié ?
              </Link>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading || !email || !password}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Connexion en cours...
                </>
              ) : (
                'Se connecter'
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Pas encore de compte ?{' '}
              <Link to="/register" className="auth-link">
                S'inscrire
              </Link>
            </p>
          </div>
        </div>

        <div className="auth-info">
          <div className="auth-info-content">
            <h3>Conjoint de Fait</h3>
            <p className="auth-info-text">
              La plateforme dédiée aux projets d'immigration canadienne.
              Trouvez votre partenaire pour une démarche de conjoint de fait.
            </p>
            <div className="features">
              <div className="feature">
                <span className="feature-icon">🎯</span>
                <span>Focus immigration Canada</span>
              </div>
              <div className="feature">
                <span className="feature-icon">🔒</span>
                <span>Environnement sécurisé</span>
              </div>
              <div className="feature">
                <span className="feature-icon">💼</span>
                <span>Matching par compétences</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;