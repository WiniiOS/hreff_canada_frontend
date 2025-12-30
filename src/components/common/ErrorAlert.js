import React from 'react';
import '../../styles/components.css';

const ErrorAlert = ({ error, onRetry, onClose }) => {
  if (!error) return null;

  return (
    <div className="error-alert">
      <div className="error-content">
        <div className="error-icon">⚠️</div>
        <div className="error-message">
          <strong>Erreur :</strong> {error}
        </div>
      </div>
      <div className="error-actions">
        {onRetry && (
          <button onClick={onRetry} className="btn btn-primary btn-sm">
            Réessayer
          </button>
        )}
        {onClose && (
          <button onClick={onClose} className="btn btn-text btn-sm">
            Fermer
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorAlert;