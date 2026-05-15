import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { userAPI, matchAPI } from '../../api';
import '../../styles/components.css';

const DashboardPage = () => {
  const { user } = useAuth();
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fonction pour calculer la complétion du profil
  const calculateProfileCompletion = useCallback((profile) => {
    if (!profile) return;
    
    let completed = 0;
    const fields = [
      profile.profession,
      profile.city,
      profile.phoneNumber,
      profile.childrenCount !== undefined,
      profile.passportValid !== undefined,
      profile.photoUrls?.length > 0,
    ];
    
    completed = fields.filter(Boolean).length;
    setProfileCompletion(Math.round((completed / fields.length) * 100));
  }, []);

  // Fonction pour charger les données du dashboard
  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [profileData, matchesData] = await Promise.all([
        userAPI.getFullProfile(),
        matchAPI.getMatches()
      ]);
      
      calculateProfileCompletion(profileData);
      setMatches(matchesData.slice(0, 3));
    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
    } finally {
      setLoading(false);
    }
  }, [calculateProfileCompletion]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const quickActions = [
    {
      title: 'Rechercher des partenaires',
      icon: '🔍',
      path: '/search',
      color: 'var(--canada-red)',
      description: 'Trouvez votre conjoint de fait'
    },
    {
      title: 'Voir mes matches',
      icon: '❤️',
      path: '/matches',
      color: 'var(--maple-red)',
      description: `${matches.length} match${matches.length !== 1 ? 'es' : ''}`
    },
    {
      title: 'Recharger mes crédits',
      icon: '💰',
      path: '/credits',
      color: 'var(--canada-gold)',
      description: `${user?.creditBalance || 0} ❤️ disponibles`
    },
    {
      title: 'Compléter mon profil',
      icon: '📝',
      path: '/profile/edit',
      color: 'var(--canada-navy)',
      description: `${profileCompletion}% complété`
    }
  ];

  // Fonction pour formater le nom d'utilisateur
  const getUsername = useCallback(() => {
    if (!user?.email) return 'Utilisateur';
    return user.email.split('@')[0];
  }, [user]);

  // Fonction pour obtenir le texte de progression
  const getProgressText = useCallback(() => {
    if (profileCompletion >= 80) {
      return 'Excellent ! Votre profil est presque complet';
    } else if (profileCompletion >= 50) {
      return 'Continuez à compléter votre profil';
    } else {
      return 'Commencez à compléter votre profil';
    }
  }, [profileCompletion]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement du tableau de bord...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* En-tête */}
        <div className="dashboard-header">
          <h1>Bonjour, {getUsername()} 👋</h1>
          <p className="dashboard-subtitle">
            Bienvenue sur votre tableau de bord Conjoint de Fait
          </p>
        </div>

        {/* Progression profil */}
        <div className="card profile-progress-card">
          <div className="card-header">
            <h3>Complétion de votre profil</h3>
          </div>
          <div className="progress-section">
            <div className="progress-info">
              <span className="progress-percentage">{profileCompletion}%</span>
              <span className="progress-text">
                {getProgressText()}
              </span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${profileCompletion}%` }}
              ></div>
            </div>
          </div>
          <Link to="/profile/edit" className="btn btn-outline">
            Compléter mon profil
          </Link>
        </div>

        {/* Actions rapides */}
        <div className="dashboard-section">
          <h2>Actions rapides</h2>
          <div className="quick-actions-grid">
            {quickActions.map((action, index) => (
              <Link 
                key={index}
                to={action.path}
                className="quick-action-card"
                style={{ borderTopColor: action.color }}
              >
                <div className="quick-action-icon" style={{ color: action.color }}>
                  {action.icon}
                </div>
                <h3 className="quick-action-title">{action.title}</h3>
                <p className="quick-action-description">{action.description}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Statut */}
        <div className="dashboard-grid">
          <div className="card stat-card">
            <div className="stat-icon" style={{ color: 'var(--canada-gold)' }}>
              💰
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{user?.creditBalance || 0} ❤️</h3>
              <p className="stat-label">Crédits disponibles</p>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon" style={{ color: 'var(--maple-red)' }}>
              ❤️
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{matches.length}</h3>
              <p className="stat-label">Matches</p>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon" style={{ 
              color: user?.isVerified ? 'var(--canada-red)' : 'var(--gray-400)'
            }}>
              {user?.isVerified ? '✓' : '○'}
            </div>
            <div className="stat-content">
              <h3 className="stat-value">
                {user?.isVerified ? 'Vérifié' : 'Non vérifié'}
              </h3>
              <p className="stat-label">Statut</p>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon" style={{ color: 'var(--canada-navy)' }}>
              💬
            </div>
            <div className="stat-content">
              <h3 className="stat-value">0</h3>
              <p className="stat-label">Messages non lus</p>
            </div>
          </div>
        </div>

        {/* Derniers matches */}
        {matches.length > 0 && (
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Vos derniers matches</h2>
              <Link to="/matches" className="btn btn-text">
                Voir tous →
              </Link>
            </div>
            <div className="matches-grid">
              {matches.map((match) => {
                const partner = match.user || match.partner || {};
                const initial = partner.username?.charAt(0).toUpperCase() || '?';
                const location = partner.city && partner.country 
                  ? `${partner.city}, ${partner.country}`
                  : partner.city || partner.country || 'Localisation non spécifiée';
                const userType = partner.userType === 'PRINCIPAL' 
                  ? 'Requérant Principal' 
                  : 'Requérant Secondaire';
                const name = partner.username || 'Utilisateur';

                return (
                  <div key={match.id} className="match-card">
                    <div className="match-avatar">
                      {initial}
                    </div>
                    <div className="match-info">
                      <h4>{name}</h4>
                      <p className="match-details">
                        {location}
                      </p>
                      <span className="match-type">
                        {userType}
                      </span>
                    </div>
                    <Link 
                      to={`/chat/${match.id}`}
                      className="btn btn-primary btn-sm"
                    >
                      Discuter
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Informations profil */}
        <div className="card">
          <div className="card-header">
            <h3>Informations de votre profil</h3>
          </div>
          <div className="profile-info-grid">
            <div className="info-item">
              <span className="info-label">Type d'utilisateur</span>
              <span className="info-value">
                {user?.userType === 'PRINCIPAL' 
                  ? 'Requérant Principal' 
                  : 'Requérant Secondaire'}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Recherche</span>
              <span className="info-value">
                {user?.searchPartnerType === 'PRINCIPAL' 
                  ? 'Requérant Principal' 
                  : 'Requérant Secondaire'}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Localisation</span>
              <span className="info-value">
                {user?.city || 'Non spécifié'}, {user?.country || 'Non spécifié'}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Âge</span>
              <span className="info-value">
                {user?.birthYear 
                  ? `${new Date().getFullYear() - user.birthYear} ans`
                  : 'Non spécifié'}
              </span>
            </div>
          </div>
        </div>

        {/* Section pour les nouveaux utilisateurs */}
        {profileCompletion < 50 && matches.length === 0 && (
          <div className="card welcome-card">
            <div className="card-header">
              <h3>👋 Bienvenue sur Conjoint de Fait</h3>
            </div>
            <div className="card-body">
              <p>Pour commencer votre recherche :</p>
              <ol className="welcome-steps">
                <li>Complétez votre profil à 100% pour être visible</li>
                <li>Commencez à rechercher des partenaires compatibles</li>
                <li>Utilisez vos crédits pour liker des profils</li>
                <li>Discutez avec vos matches pour avancer votre projet</li>
              </ol>
              <div className="welcome-actions">
                <Link to="/profile/edit" className="btn btn-primary">
                  Compléter mon profil
                </Link>
                <Link to="/search" className="btn btn-outline">
                  Commencer la recherche
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;