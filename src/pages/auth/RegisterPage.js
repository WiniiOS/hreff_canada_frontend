import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/components.css';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    userType: 'PRINCIPAL',
    country: 'Cameroon',
    // Valeurs par défaut pour les champs obligatoires
    birthYear: 1995,
    gender: 'MALE',
    maritalStatus: 'SINGLE'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    // Validation
    if (!formData.email.trim()) {
      setError('Veuillez entrer votre adresse email');
      return;
    }
    
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setError('Veuillez entrer une adresse email valide');
      return;
    }
    
    if (!formData.password) {
      setError('Veuillez choisir un mot de passe');
      return;
    }
    
    if (formData.password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }
    
    // Validation stricte du mot de passe selon les exigences de l'API
    const hasUpperCase = /[A-Z]/.test(formData.password);
    const hasLowerCase = /[a-z]/.test(formData.password);
    const hasNumber = /\d/.test(formData.password);
    const hasSpecialChar = /[@$!%*?&]/.test(formData.password);
    
    if (!hasUpperCase) {
      setError('Le mot de passe doit contenir au moins une majuscule');
      return;
    }
    if (!hasLowerCase) {
      setError('Le mot de passe doit contenir au moins une minuscule');
      return;
    }
    if (!hasNumber) {
      setError('Le mot de passe doit contenir au moins un chiffre');
      return;
    }
    if (!hasSpecialChar) {
      setError('Le mot de passe doit contenir au moins un caractère spécial (@$!%*?&)');
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    
    if (!acceptTerms) {
      setError('Vous devez accepter les conditions d\'utilisation');
      return;
    }
    
    setError('');
    setLoading(true);

    try {
      // Envoyer TOUS les champs requis par l'API
      const registerData = {
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        userType: formData.userType,
        birthYear: parseInt(formData.birthYear),
        gender: formData.gender,
        maritalStatus: formData.maritalStatus,
        country: formData.country
      };
      
      console.log('📝 Sending registration data:', registerData);
      
      const result = await register(registerData);
      
      if (result.success) {
        navigate('/profile/edit');
      } else {
        setError(result.error || 'Erreur lors de l\'inscription');
      }
    } catch (err) {
      console.error('Register page error:', err);
      setError(err.message || 'Une erreur inattendue est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container register-container">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Créer un compte</h2>
            <p>Rejoignez la plateforme Conjoint de Fait</p>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <div className="alert-content">
                <span className="alert-icon">⚠️</span>
                <div>
                  <strong>Erreur</strong>
                  <p>{error}</p>
                </div>
              </div>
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
                placeholder="exemple@email.com"
                autoComplete="email"
                autoFocus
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
                placeholder="Minimum 8 caractères"
                autoComplete="new-password"
              />
              <small className="form-text text-muted">
                Minimum 8 caractères (doit contenir majuscule, minuscule, chiffre et caractère spécial)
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
                placeholder="Répétez votre mot de passe"
                autoComplete="new-password"
              />
            </div>

            <div className="form-row">
              <div className="form-group half">
                <label htmlFor="birthYear" className="form-label">
                  Année de naissance *
                </label>
                <select
                  id="birthYear"
                  name="birthYear"
                  value={formData.birthYear}
                  onChange={handleChange}
                  className="form-control"
                  required
                  disabled={loading}
                >
                  {Array.from({ length: 50 }, (_, i) => {
                    const year = new Date().getFullYear() - i;
                    return (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="form-group half">
                <label htmlFor="gender" className="form-label">
                  Genre *
                </label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="form-control"
                  required
                  disabled={loading}
                >
                  <option value="MALE">Homme</option>
                  <option value="FEMALE">Femme</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="maritalStatus" className="form-label">
                Situation matrimoniale *
              </label>
              <select
                id="maritalStatus"
                name="maritalStatus"
                value={formData.maritalStatus}
                onChange={handleChange}
                className="form-control"
                required
                disabled={loading}
              >
                <option value="SINGLE">Célibataire</option>
                <option value="MARRIED">Marié(e)</option>
                <option value="DIVORCED">Divorcé(e)</option>
                <option value="WIDOWED">Veuf/Veuve</option>
              </select>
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
                <option value="Cameroon">Cameroun</option>
                <option value="France">France</option>
                <option value="Ivory Coast">Côte d'Ivoire</option>
                <option value="Senegal">Sénégal</option>
                <option value="Other">Autre</option>
              </select>
            </div>

            <div className="form-group terms-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  disabled={loading}
                />
                <span>
                  J'accepte les <Link to="/terms" target="_blank">Conditions Générales d'Utilisation</Link> et la{' '}
                  <Link to="/privacy" target="_blank">Politique de Confidentialité</Link>
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading || !acceptTerms}
            >
              {loading ? (
                <>
                  <span className="spinner spinner-sm"></span>
                  Inscription en cours...
                </>
              ) : (
                'Créer mon compte'
              )}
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