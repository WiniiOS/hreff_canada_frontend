import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../../api/authAPI';
import '../../styles/components.css';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const result = await authAPI.forgotPassword(email);
      setMessage(result.message || 'Un lien de réinitialisation a été envoyé à votre email');
    } catch (err) {
      setError(err.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Mot de passe oublié</h2>
            <p>Réinitialisez votre mot de passe</p>
          </div>

          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          {message && (
            <div className="alert alert-success">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Adresse email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-control"
                required
                disabled={loading}
                placeholder="votre@email.com"
              />
              <small className="form-text">
                Nous vous enverrons un lien de réinitialisation
              </small>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading}
            >
              {loading ? 'Envoi en cours...' : 'Envoyer le lien'}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              <Link to="/login" className="auth-link">
                ← Retour à la connexion
              </Link>
            </p>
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
            <h3>Sécurité de votre compte</h3>
            <div className="security-tips">
              <div className="tip">
                <span className="tip-icon">🔒</span>
                <div className="tip-text">
                  <strong>Lien sécurisé</strong>
                  <p>Le lien de réinitialisation expire après 24h</p>
                </div>
              </div>
              <div className="tip">
                <span className="tip-icon">📧</span>
                <div className="tip-text">
                  <strong>Vérifiez vos spams</strong>
                  <p>Si vous ne voyez pas notre email, vérifiez votre dossier spam</p>
                </div>
              </div>
              <div className="tip">
                <span className="tip-icon">🔄</span>
                <div className="tip-text">
                  <strong>Mot de passe fort</strong>
                  <p>Utilisez au moins 8 caractères avec chiffres et lettres</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;