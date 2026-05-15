import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { userAPI, profileAPI } from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/components.css';

const EditProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    birthYear: '',
    gender: '',
    maritalStatus: '',
    phoneNumber: '',
    profession: '',
    city: '',
    childrenCount: 0,
    passportValid: false
  });
  
  const [specificData, setSpecificData] = useState({
    educationLevel: '',
    professionalExperience: '',
    frenchTestCO: '',
    frenchTestCE: '',
    frenchTestEO: '',
    frenchTestEE: '',
    englishTestAvailable: false,
    diplomaEquivalenceAvailable: false,
    financingPercentage: '',
    frenchTestAvailable: false
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [photos, setPhotos] = useState([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  // Fonction pour charger le profil utilisateur
  const loadUserProfile = useCallback(async () => {
    if (!user) return;
    
    try {
      const profile = await userAPI.getFullProfile();
      
      // Remplir données générales
      setFormData({
        birthYear: profile.birthYear || '',
        gender: profile.gender || '',
        maritalStatus: profile.maritalStatus || '',
        phoneNumber: profile.phoneNumber || '',
        profession: profile.profession || '',
        city: profile.city || '',
        childrenCount: profile.childrenCount || 0,
        passportValid: profile.passportValid || false
      });
      
      setPhotos(profile.photoUrls || []);
      
      // Remplir données spécifiques
      if (user.userType === 'PRINCIPAL' && profile.principalProfile) {
        const principal = profile.principalProfile;
        setSpecificData(prev => ({
          ...prev,
          educationLevel: principal.educationLevel || '',
          professionalExperience: principal.professionalExperience || '',
          frenchTestCO: principal.frenchTestCO || '',
          frenchTestCE: principal.frenchTestCE || '',
          frenchTestEO: principal.frenchTestEO || '',
          frenchTestEE: principal.frenchTestEE || '',
          englishTestAvailable: principal.englishTestAvailable || false,
          diplomaEquivalenceAvailable: principal.diplomaEquivalenceAvailable || false
        }));
      } else if (user.userType === 'SECONDARY' && profile.secondaryProfile) {
        const secondary = profile.secondaryProfile;
        setSpecificData(prev => ({
          ...prev,
          financingPercentage: secondary.financingPercentage || '',
          frenchTestAvailable: secondary.frenchTestAvailable || false
        }));
      }
    } catch (error) {
      console.error('Erreur chargement profil:', error);
      setError('Impossible de charger votre profil');
    }
  }, [user]);

  useEffect(() => {
    loadUserProfile();
  }, [loadUserProfile]);

  const handleGeneralChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSpecificChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSpecificData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const calculateAge = () => {
    if (!formData.birthYear) return 0;
    return new Date().getFullYear() - parseInt(formData.birthYear);
  };

  const validateStep1 = () => {
    const age = calculateAge();
    if (age < 20 || age > 45) {
      setError('L\'âge doit être entre 20 et 45 ans');
      return false;
    }
    if (!formData.gender) {
      setError('Veuillez sélectionner votre genre');
      return false;
    }
    if (!formData.maritalStatus) {
      setError('Veuillez sélectionner votre statut matrimonial');
      return false;
    }
    if (!formData.profession) {
      setError('Veuillez indiquer votre profession');
      return false;
    }
    if (!formData.city) {
      setError('Veuillez indiquer votre ville');
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    setError('');
    if (currentStep === 1 && !validateStep1()) {
      return;
    }
    setCurrentStep(prev => prev + 1);
  };

  const handlePreviousStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    if (photos.length + files.length > 5) {
      setError('Maximum 5 photos autorisées');
      return;
    }
    
    setUploadingPhotos(true);
    try {
      const result = await profileAPI.uploadPhotos(files);
      setPhotos(prev => [...prev, ...result.urls]);
    } catch (error) {
      setError('Erreur lors du téléchargement des photos');
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleRemovePhoto = (index) => {
    if (!window.confirm('Supprimer cette photo ?')) return;
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Mettre à jour les données générales
      await userAPI.updateGeneralProfile(formData);
      
      // Mettre à jour les données spécifiques
      if (user.userType === 'PRINCIPAL') {
        await profileAPI.updatePrincipalProfile({
          educationLevel: specificData.educationLevel,
          professionalExperience: specificData.professionalExperience,
          frenchTestCO: specificData.frenchTestCO ? parseInt(specificData.frenchTestCO) : undefined,
          frenchTestCE: specificData.frenchTestCE ? parseInt(specificData.frenchTestCE) : undefined,
          frenchTestEO: specificData.frenchTestEO ? parseInt(specificData.frenchTestEO) : undefined,
          frenchTestEE: specificData.frenchTestEE ? parseInt(specificData.frenchTestEE) : undefined,
          englishTestAvailable: specificData.englishTestAvailable,
          diplomaEquivalenceAvailable: specificData.diplomaEquivalenceAvailable
        });
      } else {
        await profileAPI.updateSecondaryProfile({
          financingPercentage: specificData.financingPercentage,
          frenchTestAvailable: specificData.frenchTestAvailable
        });
      }
      
      // Mettre à jour le contexte d'authentification
      if (updateProfile) {
        await updateProfile();
      }
      
      alert('Profil mis à jour avec succès !');
      navigate('/profile');
      
    } catch (error) {
      setError(error.message || 'Erreur lors de la mise à jour du profil');
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour obtenir l'âge formaté
  const getFormattedAge = () => {
    const age = calculateAge();
    return age > 0 ? `${age} ans` : '--';
  };

  // Fonction pour obtenir le texte de l'étape
  const getStepText = (stepNumber) => {
    switch (stepNumber) {
      case 1:
        return 'Informations générales';
      case 2:
        return 'Photos';
      case 3:
        return 'Informations spécifiques';
      default:
        return `Étape ${stepNumber}`;
    }
  };

  // Correction de l'attribut alt de l'image (ligne 386)
  // Avant : <img src={photo} alt={`Photo ${index + 1}`} />
  // Après :
  const getPhotoAltText = (index) => {
    return `Photo ${index + 1} du profil`;
  };

  return (
    <div className="edit-profile-page">
      <div className="container">
        <div className="edit-profile-header">
          <h1>Modifier mon profil</h1>
          <p>Complétez votre profil pour augmenter vos chances de match</p>
        </div>

        {/* Étapes */}
        <div className="steps-container">
          <div className="steps">
            {[1, 2, 3].map((step) => (
              <div key={step} className={`step ${currentStep >= step ? 'active' : ''}`}>
                <div className="step-number">{step}</div>
                <div className="step-label">{getStepText(step)}</div>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {/* Étape 1: Informations générales */}
        {currentStep === 1 && (
          <div className="edit-profile-form">
            <h2>Informations générales</h2>
            
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">
                  Année de naissance *
                </label>
                <input
                  type="number"
                  name="birthYear"
                  value={formData.birthYear}
                  onChange={handleGeneralChange}
                  className="form-control"
                  min="1978"
                  max="2005"
                  required
                />
                <small className="form-text">
                  Âge actuel: {getFormattedAge()} (20-45 ans requis)
                </small>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Genre *
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleGeneralChange}
                  className="form-control"
                  required
                >
                  <option value="">Sélectionner</option>
                  <option value="MALE">Homme</option>
                  <option value="FEMALE">Femme</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Statut matrimonial *
                </label>
                <select
                  name="maritalStatus"
                  value={formData.maritalStatus}
                  onChange={handleGeneralChange}
                  className="form-control"
                  required
                >
                  <option value="">Sélectionner</option>
                  <option value="SINGLE">Célibataire</option>
                  <option value="MARRIED">Marié(e)</option>
                  <option value="WIDOWED">Veuf(ve)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Profession *
                </label>
                <input
                  type="text"
                  name="profession"
                  value={formData.profession}
                  onChange={handleGeneralChange}
                  className="form-control"
                  required
                  placeholder="Ex: Ingénieur logiciel"
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Ville *
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleGeneralChange}
                  className="form-control"
                  required
                  placeholder="Ex: Yaoundé"
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Numéro de téléphone
                </label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleGeneralChange}
                  className="form-control"
                  placeholder="+237 6XXXXXXXX"
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Nombre d'enfants
                </label>
                <input
                  type="number"
                  name="childrenCount"
                  value={formData.childrenCount}
                  onChange={handleGeneralChange}
                  className="form-control"
                  min="0"
                />
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="passportValid"
                    checked={formData.passportValid}
                    onChange={handleGeneralChange}
                  />
                  <span>Je possède un passeport valide</span>
                </label>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={handleNextStep}
                className="btn btn-primary"
              >
                Suivant →
              </button>
            </div>
          </div>
        )}

        {/* Étape 2: Photos */}
        {currentStep === 2 && (
          <div className="edit-profile-form">
            <h2>Photos de profil</h2>
            <p className="form-description">
              Les photos ne sont visibles qu'après déblocage par un match (1000 ❤️)
            </p>

            <div className="photos-section">
              <div className="photos-grid">
                {photos.map((photo, index) => (
                  <div key={index} className="photo-item">
                    <div className="photo-thumbnail">
                      <img 
                        src={photo} 
                        alt={getPhotoAltText(index)} 
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(index)}
                      className="btn-remove-photo"
                      aria-label={`Supprimer ${getPhotoAltText(index)}`}
                    >
                      ✕
                    </button>
                  </div>
                ))}
                
                {photos.length < 5 && (
                  <label className="photo-upload-item">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      disabled={uploadingPhotos}
                      style={{ display: 'none' }}
                    />
                    <div className="photo-upload-box">
                      {uploadingPhotos ? (
                        <div className="uploading-text">Téléchargement...</div>
                      ) : (
                        <>
                          <div className="upload-icon">+</div>
                          <div className="upload-text">Ajouter une photo</div>
                        </>
                      )}
                    </div>
                  </label>
                )}
              </div>
              
              <div className="photos-info">
                <p>
                  <strong>Recommandations :</strong>
                </p>
                <ul>
                  <li>Maximum 5 photos</li>
                  <li>Format JPG ou PNG</li>
                  <li>5Mo maximum par photo</li>
                  <li>Photos récentes et claires</li>
                  <li>Visage visible</li>
                </ul>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={handlePreviousStep}
                className="btn btn-outline"
              >
                ← Précédent
              </button>
              <button
                type="button"
                onClick={handleNextStep}
                className="btn btn-primary"
                disabled={photos.length === 0}
              >
                Suivant →
              </button>
            </div>
          </div>
        )}

        {/* Étape 3: Informations spécifiques */}
        {currentStep === 3 && (
          <div className="edit-profile-form">
            <h2>Informations spécifiques</h2>
            <p className="form-description">
              {user.userType === 'PRINCIPAL' 
                ? 'Informations requises pour l\'immigration canadienne'
                : 'Informations sur votre capacité à financer le projet'}
            </p>

            {user.userType === 'PRINCIPAL' ? (
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">
                    Niveau d'études *
                  </label>
                  <select
                    name="educationLevel"
                    value={specificData.educationLevel}
                    onChange={handleSpecificChange}
                    className="form-control"
                    required
                  >
                    <option value="">Sélectionner</option>
                    <option value="BAC_PLUS_2">BAC+2</option>
                    <option value="BAC_PLUS_3">BAC+3</option>
                    <option value="BAC_PLUS_4">BAC+4</option>
                    <option value="BAC_PLUS_5">BAC+5</option>
                    <option value="BAC_PLUS_7">BAC+7</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Expérience professionnelle *
                  </label>
                  <select
                    name="professionalExperience"
                    value={specificData.professionalExperience}
                    onChange={handleSpecificChange}
                    className="form-control"
                    required
                  >
                    <option value="">Sélectionner</option>
                    <option value="TWO_YEARS">2 ans</option>
                    <option value="THREE_YEARS">3 ans</option>
                    <option value="FOUR_YEARS">4 ans</option>
                    <option value="FIVE_YEARS_PLUS">5 ans et plus</option>
                  </select>
                </div>

                <h3 className="section-title">Scores TCF/TEF</h3>
                
                <div className="form-group">
                  <label className="form-label">
                    Compréhension Orale (CO)
                  </label>
                  <input
                    type="number"
                    name="frenchTestCO"
                    value={specificData.frenchTestCO}
                    onChange={handleSpecificChange}
                    className="form-control"
                    min="0"
                    max="699"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Compréhension Écrite (CE)
                  </label>
                  <input
                    type="number"
                    name="frenchTestCE"
                    value={specificData.frenchTestCE}
                    onChange={handleSpecificChange}
                    className="form-control"
                    min="0"
                    max="699"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Expression Orale (EO)
                  </label>
                  <input
                    type="number"
                    name="frenchTestEO"
                    value={specificData.frenchTestEO}
                    onChange={handleSpecificChange}
                    className="form-control"
                    min="0"
                    max="699"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Expression Écrite (EE)
                  </label>
                  <input
                    type="number"
                    name="frenchTestEE"
                    value={specificData.frenchTestEE}
                    onChange={handleSpecificChange}
                    className="form-control"
                    min="0"
                    max="699"
                  />
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="englishTestAvailable"
                      checked={specificData.englishTestAvailable}
                      onChange={handleSpecificChange}
                    />
                    <span>Je dispose d'un test d'anglais (IELTS)</span>
                  </label>
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="diplomaEquivalenceAvailable"
                      checked={specificData.diplomaEquivalenceAvailable}
                      onChange={handleSpecificChange}
                    />
                    <span>J'ai une équivalence de diplôme pour le Canada</span>
                  </label>
                </div>
              </div>
            ) : (
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">
                    Niveau de financement *
                  </label>
                  <select
                    name="financingPercentage"
                    value={specificData.financingPercentage}
                    onChange={handleSpecificChange}
                    className="form-control"
                    required
                  >
                    <option value="">Sélectionner</option>
                    <option value="FULL">100% du projet</option>
                    <option value="HALF">50% du projet</option>
                  </select>
                  <small className="form-text">
                    Indiquez le pourcentage que vous pouvez financer
                  </small>
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="frenchTestAvailable"
                      checked={specificData.frenchTestAvailable}
                      onChange={handleSpecificChange}
                    />
                    <span>Je dispose d'un test de français (TCF/TEF)</span>
                  </label>
                </div>
              </div>
            )}

            <div className="form-actions">
              <button
                type="button"
                onClick={handlePreviousStep}
                className="btn btn-outline"
              >
                ← Précédent
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EditProfilePage;