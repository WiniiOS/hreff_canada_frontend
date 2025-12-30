import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/components.css';

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="logo">
            <Link to="/">
              <h1 className="logo-text">❤️ Conjoint de Fait</h1>
            </Link>
            <span className="logo-subtitle">Immigration Canadienne</span>
          </div>

          <nav className="nav">
            {isAuthenticated ? (
              <>
                <div className="nav-user-info">
                  <span className="user-credits">
                    {user?.creditBalance || 0} ❤️
                  </span>
                  <span className="user-name">
                    {user?.email?.split('@')[0]}
                  </span>
                  {user?.isVerified && (
                    <span className="verified-badge">✓ Vérifié</span>
                  )}
                </div>

                <div className="nav-links">
                  <Link to="/dashboard" className="nav-link">
                    Tableau de bord
                  </Link>
                  <Link to="/search" className="nav-link">
                    Recherche
                  </Link>
                  <Link to="/matches" className="nav-link">
                    Matches
                  </Link>
                  <Link to="/credits" className="nav-link">
                    Crédits
                  </Link>
                  <Link to="/profile" className="nav-link">
                    Mon profil
                  </Link>
                  <button onClick={handleLogout} className="btn btn-outline btn-sm">
                    Déconnexion
                  </button>
                </div>
              </>
            ) : (
              <div className="nav-links">
                <Link to="/login" className="nav-link">
                  Connexion
                </Link>
                <Link to="/register" className="btn btn-primary">
                  S'inscrire
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;