import React, { useState } from 'react';
import '../../styles/components.css';

const PaymentForm = ({ offer, onSubmit, onCancel }) => {
  const [paymentMethod, setPaymentMethod] = useState('orange');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validateForm = () => {
    if (paymentMethod === 'orange' || paymentMethod === 'mtn') {
      if (!phoneNumber.trim()) {
        setError('Veuillez entrer votre numéro de téléphone');
        return false;
      }
      if (!/^(\+237)?[6-9]\d{8}$/.test(phoneNumber.replace(/\s/g, ''))) {
        setError('Numéro de téléphone invalide');
        return false;
      }
    } else if (paymentMethod === 'card') {
      if (!cardNumber.trim() || cardNumber.replace(/\s/g, '').length !== 16) {
        setError('Numéro de carte invalide');
        return false;
      }
      if (!cardExpiry.trim() || !/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setError('Date d\'expiration invalide (MM/AA)');
        return false;
      }
      if (!cardCvc.trim() || cardCvc.length !== 3) {
        setError('Code CVC invalide');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    const paymentData = {
      offerId: offer.id,
      paymentMethod,
      ...(paymentMethod === 'orange' || paymentMethod === 'mtn') && {
        phoneNumber
      },
      ...(paymentMethod === 'card') && {
        cardNumber: cardNumber.replace(/\s/g, ''),
        cardExpiry,
        cardCvc
      }
    };

    try {
      await onSubmit(paymentData);
    } catch (err) {
      setError(err.message || 'Erreur lors du paiement');
    } finally {
      setLoading(false);
    }
  };

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    
    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const formatExpiry = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  return (
    <div className="payment-form">
      <div className="payment-summary">
        <h3>Récapitulatif de votre achat</h3>
        <div className="payment-details">
          <div className="payment-item">
            <span>Offre sélectionnée:</span>
            <strong>{offer.heartsAmount} ❤️</strong>
          </div>
          <div className="payment-item">
            <span>Montant:</span>
            <strong>{offer.priceCFA.toLocaleString()} F CFA</strong>
          </div>
          <div className="payment-item">
            <span>Équivalent:</span>
            <strong>{offer.priceEUR} €</strong>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="payment-form-content">
        <div className="payment-methods">
          <h4>Méthode de paiement</h4>
          
          <div className="method-options">
            <label className={`method-option ${paymentMethod === 'orange' ? 'active' : ''}`}>
              <input
                type="radio"
                name="paymentMethod"
                value="orange"
                checked={paymentMethod === 'orange'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <div className="method-content">
                <div className="method-icon">📱</div>
                <div className="method-info">
                  <div className="method-name">Orange Money</div>
                  <div className="method-fee">Frais: 0%</div>
                </div>
              </div>
            </label>
            
            <label className={`method-option ${paymentMethod === 'mtn' ? 'active' : ''}`}>
              <input
                type="radio"
                name="paymentMethod"
                value="mtn"
                checked={paymentMethod === 'mtn'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <div className="method-content">
                <div className="method-icon">📱</div>
                <div className="method-info">
                  <div className="method-name">MTN Money</div>
                  <div className="method-fee">Frais: 0%</div>
                </div>
              </div>
            </label>
            
            <label className={`method-option ${paymentMethod === 'card' ? 'active' : ''}`}>
              <input
                type="radio"
                name="paymentMethod"
                value="card"
                checked={paymentMethod === 'card'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <div className="method-content">
                <div className="method-icon">💳</div>
                <div className="method-info">
                  <div className="method-name">Carte bancaire</div>
                  <div className="method-fee">Visa, Mastercard</div>
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Mobile Money form */}
        {(paymentMethod === 'orange' || paymentMethod === 'mtn') && (
          <div className="payment-section">
            <div className="form-group">
              <label className="form-label">
                Numéro de téléphone {paymentMethod === 'orange' ? 'Orange Money' : 'MTN Money'} *
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="form-control"
                placeholder="Ex: +237 6XXXXXXXX"
                required
              />
              <small className="form-text">
                Vous recevrez une demande de confirmation sur votre téléphone
              </small>
            </div>
          </div>
        )}

        {/* Card form */}
        {paymentMethod === 'card' && (
          <div className="payment-section">
            <div className="form-group">
              <label className="form-label">
                Numéro de carte *
              </label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                className="form-control"
                placeholder="1234 5678 9012 3456"
                maxLength="19"
                required
              />
            </div>
            
            <div className="card-details">
              <div className="form-group">
                <label className="form-label">
                  Date d'expiration (MM/AA) *
                </label>
                <input
                  type="text"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                  className="form-control"
                  placeholder="MM/AA"
                  maxLength="5"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">
                  CVC *
                </label>
                <input
                  type="text"
                  value={cardCvc}
                  onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').substring(0, 3))}
                  className="form-control"
                  placeholder="123"
                  maxLength="3"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* Security info */}
        <div className="payment-security">
          <div className="security-icon">🔒</div>
          <div className="security-info">
            <strong>Paiement sécurisé</strong>
            <p>Vos données sont chiffrées et protégées</p>
          </div>
        </div>

        <div className="payment-actions">
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-outline"
            disabled={loading}
          >
            Annuler
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Traitement...' : `Payer ${offer.priceCFA.toLocaleString()} F CFA`}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PaymentForm;