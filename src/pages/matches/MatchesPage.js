import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { matchAPI, chatAPI } from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/components.css';

const MatchesPage = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all, active, pending, blocked
  const [initiatingChat, setInitiatingChat] = useState(null);

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    setLoading(true);
    setError('');
    
    try {
      const matchesData = await matchAPI.getMatches();
      setMatches(matchesData);
    } catch (err) {
      setError('Erreur lors du chargement des matches');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInitiateChat = async (matchId) => {
    if (!window.confirm('Initier une discussion coûte 500 ❤️. Continuer ?')) {
      return;
    }

    setInitiatingChat(matchId);
    
    try {
      const result = await matchAPI.initiateChat(matchId);
      
      if (result.success) {
        // Mettre à jour le match localement
        setMatches(prev => prev.map(match => 
          match.id === matchId 
            ? { ...match, chatInitiated: true, chatStatus: 'ACTIVE' }
            : match
        ));
        
        alert('Discussion initiée avec succès !');
      }
    } catch (error) {
      alert(error.message || 'Erreur lors de l\'initiation de la discussion');
    } finally {
      setInitiatingChat(null);
    }
  };

  const handleUnlockPersonalInfo = async (matchId) => {
    if (!window.confirm('Débloquer les infos personnelles coûte 1000 ❤️. Continuer ?')) {
      return;
    }

    try {
      const result = await matchAPI.unlockPersonalInfo(matchId);
      
      if (result.success) {
        setMatches(prev => prev.map(match => 
          match.id === matchId 
            ? { ...match, personalInfoUnlocked: true }
            : match
        ));
        
        alert('Informations personnelles débloquées !');
      }
    } catch (error) {
      alert(error.message || 'Erreur lors du déblocage');
    }
  };

  const handleBlockMatch = async (matchId) => {
    const reason = prompt('Veuillez indiquer la raison du blocage :');
    if (!reason) return;

    if (!window.confirm('Êtes-vous sûr de vouloir bloquer ce match ?')) {
      return;
    }

    try {
      await matchAPI.blockMatch(matchId, reason);
      
      setMatches(prev => prev.map(match => 
        match.id === matchId 
          ? { ...match, status: 'BLOCKED', chatStatus: 'BLOCKED' }
          : match
      ));
      
      alert('Match bloqué avec succès');
    } catch (error) {
      alert('Erreur lors du blocage du match');
    }
  };

  const filteredMatches = matches.filter(match => {
    if (filter === 'all') return true;
    if (filter === 'active') return match.chatStatus === 'ACTIVE';
    if (filter === 'pending') return !match.chatInitiated;
    if (filter === 'blocked') return match.status === 'BLOCKED';
    return true;
  });

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement de vos matches...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="alert alert-error">{error}</div>
        <button onClick={loadMatches} className="btn btn-primary">
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="matches-page">
      <div className="container">
        {/* En-tête */}
        <div className="matches-header">
          <div className="matches-title">
            <h1>Mes Matches</h1>
            <p className="matches-count">
              {matches.length} match{matches.length > 1 ? 'es' : ''} au total
            </p>
          </div>
          
          <div className="matches-filters">
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              Tous ({matches.length})
            </button>
            <button
              className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
              onClick={() => setFilter('active')}
            >
              Actifs ({matches.filter(m => m.chatStatus === 'ACTIVE').length})
            </button>
            <button
              className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
              onClick={() => setFilter('pending')}
            >
              En attente ({matches.filter(m => !m.chatInitiated).length})
            </button>
            <button
              className={`filter-btn ${filter === 'blocked' ? 'active' : ''}`}
              onClick={() => setFilter('blocked')}
            >
              Bloqués ({matches.filter(m => m.status === 'BLOCKED').length})
            </button>
          </div>
        </div>

        {/* Liste des matches */}
        {filteredMatches.length === 0 ? (
          <div className="empty-matches">
            <div className="empty-icon">💔</div>
            <h2>Pas encore de matches</h2>
            <p>
              {filter === 'all' 
                ? 'Commencez à liker des profils pour trouver des matches !'
                : filter === 'active'
                ? 'Aucune discussion active pour le moment'
                : filter === 'pending'
                ? 'Tous vos matches ont des discussions initiées'
                : 'Aucun match bloqué'}
            </p>
            {filter === 'all' && (
              <Link to="/search" className="btn btn-primary">
                Commencer la recherche
              </Link>
            )}
          </div>
        ) : (
          <div className="matches-grid">
            {filteredMatches.map((match) => (
              <div key={match.id} className="match-card">
                <div className="match-card-header">
                  <div className="match-avatar">
                    {match.user?.username?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                  <div className="match-info">
                    <h3 className="match-name">
                      {match.user?.username || 'Utilisateur'}
                    </h3>
                    <div className="match-details">
                      <span className="match-type">
                        {match.user?.userType === 'PRINCIPAL' 
                          ? 'Requérant Principal' 
                          : 'Requérant Secondaire'}
                      </span>
                      <span className="match-location">
                        {match.user?.city}, {match.user?.country}
                      </span>
                    </div>
                    <div className="match-stats">
                      <span className="match-age">
                        {match.user?.age || '?'} ans
                      </span>
                      {match.user?.isVerified && (
                        <span className="verified-badge">✓ Vérifié</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="match-card-content">
                  <div className="match-status">
                    <div className="status-item">
                      <span className="status-label">Statut:</span>
                      <span className={`status-value ${match.status?.toLowerCase()}`}>
                        {match.status === 'MATCHED' ? 'Match' : 
                         match.status === 'PENDING' ? 'En attente' : 
                         match.status === 'BLOCKED' ? 'Bloqué' : 'Archivé'}
                      </span>
                    </div>
                    
                    <div className="status-item">
                      <span className="status-label">Discussion:</span>
                      <span className={`status-value ${match.chatStatus?.toLowerCase()}`}>
                        {match.chatInitiated ? 'Active' : 'Non initiée'}
                      </span>
                    </div>
                    
                    <div className="status-item">
                      <span className="status-label">Infos débloquées:</span>
                      <span className="status-value">
                        {match.personalInfoUnlocked ? '✅ Oui' : '❌ Non'}
                      </span>
                    </div>
                    
                    <div className="status-item">
                      <span className="status-label">Téléphone:</span>
                      <span className="status-value">
                        {match.phoneNumberUnlocked ? '✅ Oui' : '❌ Non'}
                      </span>
                    </div>
                  </div>

                  {match.lastMessage && (
                    <div className="last-message">
                      <span className="last-message-label">Dernier message:</span>
                      <p className="last-message-content">
                        {match.lastMessage.content}
                      </p>
                      <span className="last-message-time">
                        {new Date(match.lastMessage.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="match-card-actions">
                  {match.chatInitiated ? (
                    <>
                      <Link 
                        to={`/chat/${match.id}`}
                        className="btn btn-primary"
                      >
                        💬 Ouvrir le chat
                      </Link>
                      
                      {!match.personalInfoUnlocked && (
                        <button
                          onClick={() => handleUnlockPersonalInfo(match.id)}
                          className="btn btn-outline"
                          title="Débloquer infos personnelles (1000 ❤️)"
                        >
                          🔓 Infos
                        </button>
                      )}
                    </>
                  ) : (
                    <button
                      onClick={() => handleInitiateChat(match.id)}
                      disabled={initiatingChat === match.id}
                      className="btn btn-primary"
                    >
                      {initiatingChat === match.id ? (
                        'Initialisation...'
                      ) : (
                        <>
                          💬 Initier discussion (500 ❤️)
                        </>
                      )}
                    </button>
                  )}
                  
                  {match.status !== 'BLOCKED' && (
                    <button
                      onClick={() => handleBlockMatch(match.id)}
                      className="btn btn-text btn-danger"
                    >
                      🚫 Bloquer
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Statistiques */}
        <div className="matches-stats">
          <div className="stats-card">
            <h3>Statistiques de vos matches</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-number">{matches.length}</div>
                <div className="stat-label">Total matches</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">
                  {matches.filter(m => m.chatInitiated).length}
                </div>
                <div className="stat-label">Discussions actives</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">
                  {matches.filter(m => m.personalInfoUnlocked).length}
                </div>
                <div className="stat-label">Infos débloquées</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">
                  {matches.filter(m => m.status === 'BLOCKED').length}
                </div>
                <div className="stat-label">Bloqués</div>
              </div>
            </div>
          </div>
        </div>

        {/* Conseils */}
        <div className="matches-tips">
          <h3>Conseils pour réussir vos matches</h3>
          <div className="tips-grid">
            <div className="tip-card">
              <div className="tip-icon">💬</div>
              <h4>Initiez la discussion</h4>
              <p>Envoyez un premier message personnalisé pour augmenter vos chances</p>
            </div>
            <div className="tip-card">
              <div className="tip-icon">🔓</div>
              <h4>Débloquez les infos</h4>
              <p>Accédez aux photos et détails pour mieux connaître votre match</p>
            </div>
            <div className="tip-card">
              <div className="tip-icon">🎯</div>
              <h4>Soyez clair sur vos objectifs</h4>
              <p>Exprimez clairement vos attentes concernant le projet d'immigration</p>
            </div>
            <div className="tip-card">
              <div className="tip-icon">⏰</div>
              <h4>Répondez rapidement</h4>
              <p>Les réponses rapides montrent votre sérieux et intérêt</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MatchesPage;