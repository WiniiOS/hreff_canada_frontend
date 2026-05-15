import React, { useState, useEffect, useCallback } from 'react';
import { searchAPI, likeAPI } from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/components.css';

const SearchPage = () => {
  const { user } = useAuth(); // Conserver user pour utilisation
  const [profiles, setProfiles] = useState([]);
  const [currentProfile, setCurrentProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [swipeDirection, setSwipeDirection] = useState(null);
  const [filters, setFilters] = useState({
    minAge: 20,
    maxAge: 45,
    city: '',
    onlyVerified: false,
  });
  const [showFilters, setShowFilters] = useState(false);

  // Fonction pour charger les profils avec useCallback
  const loadProfiles = useCallback(async () => {
    setLoading(true);
    setError('');
    
    try {
      // Utiliser les informations de l'utilisateur pour les filtres par défaut
      const searchFilters = {
        ...filters,
        limit: 10,
        page: 1,
        // Filtrer automatiquement par type de partenaire recherché
        userType: user?.searchPartnerType || 'SECONDARY',
        // Exclure l'utilisateur lui-même
        excludeUserId: user?.id
      };
      
      const response = await searchAPI.searchProfiles(searchFilters);
      
      setProfiles(response.data);
      if (response.data.length > 0) {
        setCurrentProfile(response.data[0]);
      }
    } catch (err) {
      setError('Erreur lors du chargement des profils');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters, user]);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]); // Ajout de loadProfiles comme dépendance

  // Fonction pour liker un profil
  const handleLike = useCallback(async () => {
    if (!currentProfile) return;
    
    setSwipeDirection('right');
    
    setTimeout(async () => {
      try {
        const result = await likeAPI.sendLike(currentProfile.id);
        
        // Retirer le profil actuel
        const newProfiles = profiles.filter(p => p.id !== currentProfile.id);
        setProfiles(newProfiles);
        
        // Passer au profil suivant
        if (newProfiles.length > 0) {
          setCurrentProfile(newProfiles[0]);
        } else {
          setCurrentProfile(null);
          // Recharger plus de profils
          loadProfiles();
        }
        
        setSwipeDirection(null);
        
        // Afficher notification si match
        if (result.isMatch) {
          alert(`🎉 Match ! Vous avez un nouveau match avec ${currentProfile.username}`);
        }
      } catch (error) {
        console.error('Erreur like:', error);
        alert(error.message || 'Erreur lors du like');
        setSwipeDirection(null);
      }
    }, 300);
  }, [currentProfile, profiles, loadProfiles]);

  // Fonction pour passer un profil
  const handlePass = useCallback(() => {
    if (!currentProfile) return;
    
    setSwipeDirection('left');
    
    setTimeout(() => {
      const newProfiles = profiles.filter(p => p.id !== currentProfile.id);
      setProfiles(newProfiles);
      
      if (newProfiles.length > 0) {
        setCurrentProfile(newProfiles[0]);
      } else {
        setCurrentProfile(null);
        loadProfiles();
      }
      
      setSwipeDirection(null);
    }, 300);
  }, [currentProfile, profiles, loadProfiles]);

  // Fonction pour gérer le swipe
  const handleSwipe = useCallback((direction) => {
    if (direction === 'right') {
      handleLike();
    } else {
      handlePass();
    }
  }, [handleLike, handlePass]);

  // Fonction pour changer les filtres
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Fonction pour appliquer les filtres
  const applyFilters = () => {
    loadProfiles();
    setShowFilters(false);
  };

  // Fonction pour réinitialiser les filtres
  const resetFilters = () => {
    setFilters({
      minAge: 20,
      maxAge: 45,
      city: '',
      onlyVerified: false,
    });
  };

  // Fonction pour formater le texte des profils restants
  const getRemainingProfilesText = () => {
    const remaining = profiles.length - 1;
    if (remaining <= 0) return 'Dernier profil';
    return `${remaining} profil${remaining > 1 ? 's' : ''} restant${remaining > 1 ? 's' : ''}`;
  };

  // Fonction pour obtenir l'initiale du profil
  const getProfileInitial = (profile) => {
    return profile.username?.charAt(0).toUpperCase() || '?';
  };

  // Fonction pour obtenir le type de profil
  const getProfileTypeText = (profile) => {
    return profile.userType === 'PRINCIPAL' 
      ? 'Requérant Principal' 
      : 'Requérant Secondaire';
  };

  // Fonction pour obtenir la localisation
  const getProfileLocation = (profile) => {
    if (profile.city && profile.country) {
      return `${profile.city}, ${profile.country}`;
    }
    return profile.city || profile.country || 'Localisation non spécifiée';
  };

  if (loading && !currentProfile) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement des profils...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="alert alert-error">{error}</div>
        <button onClick={loadProfiles} className="btn btn-primary">
          Réessayer
        </button>
      </div>
    );
  }

  if (!currentProfile) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🔍</div>
        <h2>Aucun profil disponible</h2>
        <p>Revenez plus tard ou modifiez vos critères de recherche</p>
        <div className="empty-state-actions">
          <button onClick={loadProfiles} className="btn btn-primary">
            Actualiser la recherche
          </button>
          <button onClick={resetFilters} className="btn btn-outline">
            Réinitialiser les filtres
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="search-page">
      <div className="container">
        {/* En-tête */}
        <div className="search-header">
          <h1>Recherche de Profils</h1>
          <p className="search-subtitle">
            {user?.username || 'Chercheur'}, vous recherchez un {user?.searchPartnerType === 'PRINCIPAL' 
              ? 'Requérant Principal' 
              : 'Requérant Secondaire'}
          </p>
        </div>

        {/* Filtres */}
        <div className="filters-section">
          <button 
            className="btn btn-outline"
            onClick={() => setShowFilters(!showFilters)}
          >
            {showFilters ? 'Masquer' : 'Afficher'} les filtres
          </button>
          
          {showFilters && (
            <div className="filters-panel slide-in">
              <div className="filter-group">
                <label className="filter-label">Âge : {filters.minAge} - {filters.maxAge} ans</label>
                <div className="age-slider">
                  <input
                    type="range"
                    min="20"
                    max="45"
                    value={filters.minAge}
                    onChange={(e) => handleFilterChange('minAge', parseInt(e.target.value))}
                    className="slider"
                    aria-label="Âge minimum"
                  />
                  <input
                    type="range"
                    min="20"
                    max="45"
                    value={filters.maxAge}
                    onChange={(e) => handleFilterChange('maxAge', parseInt(e.target.value))}
                    className="slider"
                    aria-label="Âge maximum"
                  />
                </div>
              </div>
              
              <div className="filter-group">
                <label className="filter-label">Ville</label>
                <select
                  value={filters.city}
                  onChange={(e) => handleFilterChange('city', e.target.value)}
                  className="form-control"
                  aria-label="Filtrer par ville"
                >
                  <option value="">Toutes les villes</option>
                  <option value="Yaoundé">Yaoundé</option>
                  <option value="Douala">Douala</option>
                  <option value="Bafoussam">Bafoussam</option>
                </select>
              </div>
              
              <div className="filter-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={filters.onlyVerified}
                    onChange={(e) => handleFilterChange('onlyVerified', e.target.checked)}
                    aria-label="Afficher uniquement les profils vérifiés"
                  />
                  <span>Profils vérifiés uniquement</span>
                </label>
              </div>
              
              <div className="filter-actions">
                <button onClick={applyFilters} className="btn btn-primary">
                  Appliquer les filtres
                </button>
                <button onClick={resetFilters} className="btn btn-text">
                  Réinitialiser
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Carte profil */}
        <div className="profile-card-container">
          <div 
            className={`profile-card ${swipeDirection ? `swipe-${swipeDirection}` : ''}`}
            onMouseDown={(e) => {
              const card = e.currentTarget;
              let startX = e.clientX;
              
              const onMouseMove = (moveEvent) => {
                const deltaX = moveEvent.clientX - startX;
                card.style.transform = `translateX(${deltaX}px) rotate(${deltaX * 0.1}deg)`;
              };
              
              const onMouseUp = (upEvent) => {
                const deltaX = upEvent.clientX - startX;
                card.style.transform = '';
                
                if (Math.abs(deltaX) > 100) {
                  handleSwipe(deltaX > 0 ? 'right' : 'left');
                }
                
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
              };
              
              document.addEventListener('mousemove', onMouseMove);
              document.addEventListener('mouseup', onMouseUp);
            }}
            onTouchStart={(e) => {
              const card = e.currentTarget;
              let startX = e.touches[0].clientX;
              
              const onTouchMove = (moveEvent) => {
                const deltaX = moveEvent.touches[0].clientX - startX;
                card.style.transform = `translateX(${deltaX}px) rotate(${deltaX * 0.1}deg)`;
              };
              
              const onTouchEnd = (endEvent) => {
                const deltaX = endEvent.changedTouches[0].clientX - startX;
                card.style.transform = '';
                
                if (Math.abs(deltaX) > 100) {
                  handleSwipe(deltaX > 0 ? 'right' : 'left');
                }
                
                document.removeEventListener('touchmove', onTouchMove);
                document.removeEventListener('touchend', onTouchEnd);
              };
              
              document.addEventListener('touchmove', onTouchMove);
              document.addEventListener('touchend', onTouchEnd);
            }}
            aria-label={`Profil de ${currentProfile.username}`}
          >
            {/* Indicateurs swipe */}
            {swipeDirection === 'right' && (
              <div className="swipe-indicator swipe-like" aria-hidden="true">
                LIKE
              </div>
            )}
            
            {swipeDirection === 'left' && (
              <div className="swipe-indicator swipe-pass" aria-hidden="true">
                PASS
              </div>
            )}

            {/* Photo placeholder */}
            <div className="profile-photo-placeholder">
              <div className="profile-initials">
                {getProfileInitial(currentProfile)}
              </div>
              <div className="photo-restriction">
                Photos disponibles après déblocage (1000 ❤️)
              </div>
            </div>

            {/* Infos profil */}
            <div className="profile-info">
              <div className="profile-header">
                <h2 className="profile-name">{currentProfile.username}</h2>
                <div className="profile-badges">
                  {currentProfile.isVerified && (
                    <span className="badge badge-success">✓ Vérifié</span>
                  )}
                  <span className="badge badge-primary">
                    {getProfileTypeText(currentProfile)}
                  </span>
                </div>
              </div>

              <div className="profile-details">
                <div className="detail-item">
                  <span className="detail-label">Âge</span>
                  <span className="detail-value">{currentProfile.age} ans</span>
                </div>
                
                <div className="detail-item">
                  <span className="detail-label">Profession</span>
                  <span className="detail-value">{currentProfile.profession || 'Non spécifié'}</span>
                </div>
                
                <div className="detail-item">
                  <span className="detail-label">Localisation</span>
                  <span className="detail-value">
                    {getProfileLocation(currentProfile)}
                  </span>
                </div>
                
                <div className="detail-item">
                  <span className="detail-label">Membre depuis</span>
                  <span className="detail-value">{currentProfile.memberSince || 'Récemment'}</span>
                </div>
              </div>

              {/* Infos spécifiques */}
              {currentProfile.userType === 'PRINCIPAL' && currentProfile.frenchScores && (
                <div className="special-info">
                  <h4>Scores TCF/TEF</h4>
                  <div className="scores-grid">
                    <div className="score-item">
                      <span className="score-label">CO</span>
                      <span className="score-value">{currentProfile.frenchScores.CO || '-'}</span>
                    </div>
                    <div className="score-item">
                      <span className="score-label">CE</span>
                      <span className="score-value">{currentProfile.frenchScores.CE || '-'}</span>
                    </div>
                    <div className="score-item">
                      <span className="score-label">EO</span>
                      <span className="score-value">{currentProfile.frenchScores.EO || '-'}</span>
                    </div>
                    <div className="score-item">
                      <span className="score-label">EE</span>
                      <span className="score-value">{currentProfile.frenchScores.EE || '-'}</span>
                    </div>
                  </div>
                </div>
              )}

              {currentProfile.userType === 'SECONDARY' && currentProfile.financingPercentage && (
                <div className="special-info">
                  <h4>Financement</h4>
                  <div className="financing-badge">
                    {currentProfile.financingPercentage} du projet
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="profile-actions">
              <button 
                onClick={handlePass}
                className="btn-action btn-pass"
                disabled={swipeDirection !== null}
                aria-label="Passer ce profil"
              >
                <span className="btn-action-icon">✕</span>
                <span className="btn-action-text">Passer</span>
              </button>
              
              <button 
                onClick={handleLike}
                className="btn-action btn-like"
                disabled={swipeDirection !== null}
                aria-label="Liker ce profil (50 crédits)"
              >
                <span className="btn-action-icon">❤️</span>
                <span className="btn-action-text">Like (50 ❤️)</span>
              </button>
            </div>
          </div>

          {/* Instructions */}
          <div className="instructions">
            <p>Glissez à droite pour liker ❤️ (50 ❤️) ou à gauche pour passer</p>
            <p className="instructions-small">
              {getRemainingProfilesText()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;