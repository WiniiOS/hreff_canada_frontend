import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { userAPI, profileAPI } from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/components.css';

const ProfilePage = () => {
  const { updateProfile } = useAuth(); // Utiliser updateProfile
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('general');
  const [photos, setPhotos] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  // Fonction pour charger le profil
  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const profileData = await userAPI.getFullProfile();
      setProfile(profileData);
      setPhotos(profileData.photoUrls || []);
      
      // Mettre à jour le contexte si besoin
      if (updateProfile && profileData) {
        updateProfile(profileData);
      }
    } catch (error) {
      console.error('Erreur chargement profil:', error);
      setError('Impossible de charger votre profil');
    } finally {
      setLoading(false);
    }
  }, [updateProfile]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    setError('');
    try {
      const result = await profileAPI.uploadPhotos(files);
      setPhotos(prev => [...prev, ...result.urls]);
      
      // Recharger le profil pour mettre à jour les données
      await loadProfile();
    } catch (error) {
      console.error('Erreur upload photos:', error);
      setError('Erreur lors du téléchargement des photos');
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = async (index) => {
    const photoUrl = photos[index];
    if (!photoUrl) return;
    
    if (!window.confirm('Supprimer cette photo ?')) return;
    
    try {
      await profileAPI.deletePhoto(photoUrl);
      setPhotos(prev => prev.filter((_, i) => i !== index));
      
      // Recharger le profil pour mettre à jour les données
      await loadProfile();
    } catch (error) {
      console.error('Erreur suppression photo:', error);
      setError('Erreur lors de la suppression de la photo');
    }
  };

  const handleRequestVerification = async () => {
    if (!profile || profile.isVerified) return;
    
    if (window.confirm('La vérification coûte 4500 ❤️. Continuer ?')) {
      try {
        const result = await profileAPI.requestVerification();
        if (result.success) {
          alert('Demande de vérification envoyée !');
          await loadProfile();
        }
      } catch (error) {
        console.error('Erreur vérification:', error);
        setError(error.message || 'Erreur lors de la demande de vérification');
      }
    }
  };

  // Fonction pour obtenir le nom d'utilisateur
  const getUsername = () => {
    if (!profile?.email) return 'Utilisateur';
    return profile.email.split('@')[0];
  };

  // Fonction pour obtenir l'âge
  const getAge = () => {
    if (!profile?.birthYear) return 'Non spécifié';
    const age = new Date().getFullYear() - profile.birthYear;
    return `${age} ans`;
  };

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    if (!dateString) return 'Non spécifié';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement de votre profil...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="error-container">
        <h2>Profil non trouvé</h2>
        <p>{error || 'Impossible de charger votre profil'}</p>
        <button onClick={loadProfile} className="btn btn-primary">
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="container">
        {/* En-tête */}
        <div className="profile-header">
          <div className="profile-avatar-section">
            <div className="profile-avatar">
              {getUsername().charAt(0).toUpperCase()}
            </div>
            <div className="profile-title">
              <h1>{getUsername()}</h1>
              <div className="profile-badges">
                {profile.isVerified ? (
                  <span className="badge badge-success">✓ Profil vérifié</span>
                ) : (
                  <span className="badge badge-warning">Profil non vérifié</span>
                )}
                <span className="badge badge-primary">
                  {profile.userType === 'PRINCIPAL' 
                    ? 'Requérant Principal' 
                    : 'Requérant Secondaire'}
                </span>
              </div>
            </div>
          </div>
          
          <div className="profile-actions">
            <Link to="/profile/edit" className="btn btn-primary">
              ✏️ Modifier le profil
            </Link>
            {!profile.isVerified && profile.creditBalance >= 4500 && (
              <button 
                onClick={handleRequestVerification}
                className="btn btn-secondary"
              >
                ✅ Demander vérification (4500 ❤️)
              </button>
            )}
          </div>
        </div>

        {/* Onglets */}
        <div className="profile-tabs">
          <button
            className={`tab ${activeTab === 'general' ? 'active' : ''}`}
            onClick={() => setActiveTab('general')}
          >
            Informations générales
          </button>
          <button
            className={`tab ${activeTab === 'photos' ? 'active' : ''}`}
            onClick={() => setActiveTab('photos')}
          >
            Photos ({photos.length})
          </button>
          <button
            className={`tab ${activeTab === 'specific' ? 'active' : ''}`}
            onClick={() => setActiveTab('specific')}
          >
            Informations spécifiques
          </button>
          <button
            className={`tab ${activeTab === 'documents' ? 'active' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            Documents
          </button>
        </div>

        {/* Contenu onglets */}
        <div className="profile-content">
          {/* Informations générales */}
          {activeTab === 'general' && (
            <div className="info-grid">
              <div className="info-item">
                <label>Email</label>
                <div className="info-value">{profile.email}</div>
              </div>
              
              <div className="info-item">
                <label>Type d'utilisateur</label>
                <div className="info-value">
                  {profile.userType === 'PRINCIPAL' 
                    ? 'Requérant Principal' 
                    : 'Requérant Secondaire'}
                </div>
              </div>
              
              <div className="info-item">
                <label>Recherche</label>
                <div className="info-value">
                  {profile.searchPartnerType === 'PRINCIPAL' 
                    ? 'Requérant Principal' 
                    : 'Requérant Secondaire'}
                </div>
              </div>
              
              <div className="info-item">
                <label>Âge</label>
                <div className="info-value">{getAge()}</div>
              </div>
              
              <div className="info-item">
                <label>Genre</label>
                <div className="info-value">
                  {profile.gender === 'MALE' ? 'Homme' : 'Femme'}
                </div>
              </div>
              
              <div className="info-item">
                <label>Statut matrimonial</label>
                <div className="info-value">
                  {profile.maritalStatus === 'SINGLE' ? 'Célibataire' : 
                   profile.maritalStatus === 'MARRIED' ? 'Marié(e)' : 'Veuf(ve)'}
                </div>
              </div>
              
              <div className="info-item">
                <label>Profession</label>
                <div className="info-value">{profile.profession || 'Non spécifié'}</div>
              </div>
              
              <div className="info-item">
                <label>Localisation</label>
                <div className="info-value">
                  {profile.city || 'Non spécifié'}, {profile.country}
                </div>
              </div>
              
              <div className="info-item">
                <label>Nombre d'enfants</label>
                <div className="info-value">{profile.childrenCount || 0}</div>
              </div>
              
              <div className="info-item">
                <label>Passeport valide</label>
                <div className="info-value">
                  {profile.passportValid ? 'Oui' : 'Non'}
                </div>
              </div>
              
              <div className="info-item">
                <label>Crédits disponibles</label>
                <div className="info-value credits-value">
                  {profile.creditBalance} ❤️
                </div>
              </div>
              
              <div className="info-item">
                <label>Date d'inscription</label>
                <div className="info-value">
                  {formatDate(profile.createdAt)}
                </div>
              </div>
            </div>
          )}

          {/* Photos */}
          {activeTab === 'photos' && (
            <div className="photos-section">
              <div className="photos-upload">
                <label className="upload-label">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    disabled={uploading || photos.length >= 5}
                    style={{ display: 'none' }}
                  />
                  <div className="upload-box">
                    {uploading ? (
                      <div className="uploading">Téléchargement...</div>
                    ) : (
                      <>
                        <div className="upload-icon">📷</div>
                        <div className="upload-text">
                          {photos.length >= 5 
                            ? 'Limite de 5 photos atteinte'
                            : 'Ajouter des photos'}
                        </div>
                      </>
                    )}
                  </div>
                </label>
                <p className="upload-hint">
                  Maximum 5 photos, format JPG/PNG, 5Mo max par photo
                </p>
              </div>
              
              <div className="photos-grid">
                {photos.length === 0 ? (
                  <div className="no-photos">
                    <p>Aucune photo téléchargée</p>
                    <p>Les photos ne sont visibles qu'après déblocage par un match</p>
                  </div>
                ) : (
                  photos.map((photo, index) => (
                    <div key={index} className="photo-item">
                      <div className="photo-thumbnail">
                        <img 
                          src={photo} 
                          alt={`${index + 1} de ${getUsername()}`} 
                        />
                      </div>
                      <button
                        onClick={() => handleRemovePhoto(index)}
                        className="btn-remove-photo"
                        aria-label={`Supprimer la photo ${index + 1}`}
                      >
                        ✕
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Informations spécifiques */}
          {activeTab === 'specific' && (
            <div className="specific-info">
              {profile.userType === 'PRINCIPAL' && profile.principalProfile ? (
                <div className="principal-info">
                  <h3>Informations du Requérant Principal</h3>
                  
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Niveau d'études</label>
                      <div className="info-value">
                        {profile.principalProfile.educationLevel || 'Non spécifié'}
                      </div>
                    </div>
                    
                    <div className="info-item">
                      <label>Expérience professionnelle</label>
                      <div className="info-value">
                        {profile.principalProfile.professionalExperience || 'Non spécifié'}
                      </div>
                    </div>
                    
                    {profile.principalProfile.frenchTestCO && (
                      <>
                        <div className="info-item">
                          <label>TCF/TEF - Compréhension Orale</label>
                          <div className="info-value">{profile.principalProfile.frenchTestCO}</div>
                        </div>
                        <div className="info-item">
                          <label>TCF/TEF - Compréhension Écrite</label>
                          <div className="info-value">{profile.principalProfile.frenchTestCE}</div>
                        </div>
                        <div className="info-item">
                          <label>TCF/TEF - Expression Orale</label>
                          <div className="info-value">{profile.principalProfile.frenchTestEO}</div>
                        </div>
                        <div className="info-item">
                          <label>TCF/TEF - Expression Écrite</label>
                          <div className="info-value">{profile.principalProfile.frenchTestEE}</div>
                        </div>
                      </>
                    )}
                    
                    <div className="info-item">
                      <label>Test d'anglais disponible</label>
                      <div className="info-value">
                        {profile.principalProfile.englishTestAvailable ? 'Oui' : 'Non'}
                      </div>
                    </div>
                    
                    <div className="info-item">
                      <label>Équivalence de diplôme</label>
                      <div className="info-value">
                        {profile.principalProfile.diplomaEquivalenceAvailable ? 'Oui' : 'Non'}
                      </div>
                    </div>
                  </div>
                </div>
              ) : profile.userType === 'SECONDARY' && profile.secondaryProfile ? (
                <div className="secondary-info">
                  <h3>Informations du Requérant Secondaire</h3>
                  
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Niveau de financement</label>
                      <div className="info-value">
                        {profile.secondaryProfile.financingPercentage === 'FULL' 
                          ? '100% du projet' 
                          : '50% du projet'}
                      </div>
                    </div>
                    
                    <div className="info-item">
                      <label>Test de français disponible</label>
                      <div className="info-value">
                        {profile.secondaryProfile.frenchTestAvailable ? 'Oui' : 'Non'}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="no-specific-info">
                  <p>Informations spécifiques non renseignées</p>
                  <Link to="/profile/edit" className="btn btn-primary">
                    Compléter les informations
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Documents */}
          {activeTab === 'documents' && (
            <div className="documents-section">
              <div className="documents-upload">
                <h3>Télécharger un document</h3>
                <p className="upload-hint">
                  Format PDF uniquement, 10Mo maximum par fichier
                </p>
                <div className="upload-buttons">
                  <button className="btn btn-outline">
                    📄 Diplôme
                  </button>
                  <button className="btn btn-outline">
                    📝 Résultats de test
                  </button>
                  <button className="btn btn-outline">
                    📋 Équivalence de diplôme
                  </button>
                </div>
              </div>
              
              <div className="documents-list">
                <h3>Documents téléchargés</h3>
                {profile.principalProfile?.documentUrls?.length > 0 ? (
                  <ul className="documents-items">
                    {profile.principalProfile.documentUrls.map((doc, index) => (
                      <li key={index} className="document-item">
                        <span className="document-icon">📄</span>
                        <span className="document-name">Document {index + 1}</span>
                        <button className="btn-view-document">
                          Voir
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="no-documents">
                    <p>Aucun document téléchargé</p>
                    <p>Les documents sont visibles uniquement par les administrateurs</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;