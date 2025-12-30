import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/components.css';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    userType: 'PRINCIPAL',
    country: 'Cameroun'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    
    if (formData.password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }
    
    setLoading(true);

    try {
      const result = await register({
        email: formData.email,
        password: formData.password,
        userType: formData.userType,
        country: formData.country
      });
      
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error || 'Erreur lors de l\'inscription');
      }
    } catch (err) {
      setError('Une erreur est survenue lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Créer un compte</h2>
            <p>Rejoignez la plateforme Conjoint de Fait</p>
          </div>

          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Adresse email *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-control"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Mot de passe *
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="form-control"
                required
                disabled={loading}
                minLength="8"
              />
              <small className="form-text">
                Minimum 8 caractères
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                Confirmer le mot de passe *
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="form-control"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="userType" className="form-label">
                Je suis *
              </label>
              <select
                id="userType"
                name="userType"
                value={formData.userType}
                onChange={handleChange}
                className="form-control"
                required
                disabled={loading}
              >
                <option value="PRINCIPAL">Requérant Principal</option>
                <option value="SECONDARY">Requérant Secondaire</option>
              </select>
              <small className="form-text">
                {formData.userType === 'PRINCIPAL' 
                  ? 'Vous avez un profil académique solide et cherchez un financement'
                  : 'Vous avez des moyens financiers et cherchez un partenaire pour immigrer'}
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="country" className="form-label">
                Pays de résidence
              </label>
              <select
                id="country"
                name="country"
                value={formData.country}
                onChange={handleChange}
                className="form-control"
                disabled={loading}
              >
                <option value="Cameroun">Cameroun</option>
                <option value="France">France</option>
                <option value="Côte d'Ivoire">Côte d'Ivoire</option>
                <option value="Sénégal">Sénégal</option>
                <option value="Autre">Autre</option>
              </select>
            </div>

            <div className="form-group terms-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  required
                  disabled={loading}
                />
                <span>
                  J'accepte les <Link to="/terms">Conditions Générales d'Utilisation</Link> et la <Link to="/privacy">Politique de Confidentialité</Link>
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading}
            >
              {loading ? 'Inscription en cours...' : 'S\'inscrire'}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Déjà un compte ?{' '}
              <Link to="/login" className="auth-link">
                Se connecter
              </Link>
            </p>
          </div>
        </div>

        <div className="auth-info">
          <div className="auth-info-content">
            <h3>Pourquoi choisir Conjoint de Fait ?</h3>
            <div className="features">
              <div className="feature">
                <span className="feature-icon">🎯</span>
                <div className="feature-text">
                  <strong>Focus Canada</strong>
                  <p>Plateforme exclusivement dédiée à l'immigration canadienne</p>
                </div>
              </div>
              <div className="feature">
                <span className="feature-icon">🔒</span>
                <div className="feature-text">
                  <strong>Sécurité maximale</strong>
                  <p>Profils vérifiés et modérés par notre équipe</p>
                </div>
              </div>
              <div className="feature">
                <span className="feature-icon">💼</span>
                <div className="feature-text">
                  <strong>Matching intelligent</strong>
                  <p>Basé sur les compétences et objectifs d'immigration</p>
                </div>
              </div>
              <div className="feature">
                <span className="feature-icon">💖</span>
                <div className="feature-text">
                  <strong>100 crédits offerts</strong>
                  <p>Pour commencer à liker des profils gratuitement</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;