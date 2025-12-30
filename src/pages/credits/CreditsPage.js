import React, { useState, useEffect } from 'react';
import { paymentAPI, creditAPI } from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/components.css';

const CreditsPage = () => {
  const { user } = useAuth();
  const [offers, setOffers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [paymentWindow, setPaymentWindow] = useState(null);
  const [balance, setBalance] = useState(user?.creditBalance || 0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [offersData, transactionsData, balanceData] = await Promise.all([
        paymentAPI.getCreditOffers(),
        creditAPI.getTransactionHistory(),
        creditAPI.getBalance()
      ]);
      
      setOffers(offersData);
      setTransactions(transactionsData.data || []);
      setBalance(balanceData.balance);
    } catch (error) {
      console.error('Erreur chargement données:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBuyCredits = async (offer) => {
    if (user?.userType !== 'SECONDARY') {
      alert('Seuls les Requérants Secondaires peuvent acheter des crédits');
      return;
    }

    setSelectedOffer(offer);
    setProcessing(true);

    try {
      const order = await paymentAPI.createPaymentOrder(offer.id);
      
      if (order.paymentUrl) {
        // Ouvrir fenêtre de paiement
        const windowFeatures = 'width=600,height=700,scrollbars=yes';
        const paymentWin = window.open(order.paymentUrl, 'payment', windowFeatures);
        setPaymentWindow(paymentWin);
        
        // Vérifier statut périodiquement
        checkPaymentStatus(order.id);
      }
    } catch (error) {
      console.error('Erreur création commande:', error);
      alert('Erreur lors de la création de la commande');
    } finally {
      setProcessing(false);
    }
  };

  const checkPaymentStatus = async (orderId) => {
    const interval = setInterval(async () => {
      try {
        const status = await paymentAPI.checkPaymentStatus(orderId);
        
        if (status.status === 'PAID') {
          clearInterval(interval);
          alert('Paiement confirmé ! Vos crédits ont été ajoutés.');
          loadData(); // Recharger données
          
          if (paymentWindow) {
            paymentWindow.close();
            setPaymentWindow(null);
          }
        } else if (status.status === 'FAILED' || status.status === 'CANCELLED') {
          clearInterval(interval);
          alert('Paiement échoué ou annulé');
          
          if (paymentWindow) {
            paymentWindow.close();
            setPaymentWindow(null);
          }
        }
      } catch (error) {
        console.error('Erreur vérification statut:', error);
      }
    }, 3000);

    // Arrêter après 5 minutes
    setTimeout(() => {
      clearInterval(interval);
    }, 300000);
  };

  const simulatePayment = async (offer) => {
    if (process.env.NODE_ENV !== 'development') {
      alert('Simulation disponible seulement en mode développement');
      return;
    }

    setProcessing(true);
    try {
      await paymentAPI.simulatePayment(offer.id);
      alert('Paiement simulé avec succès !');
      loadData();
    } catch (error) {
      console.error('Erreur simulation:', error);
      alert('Erreur lors de la simulation');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="credits-page">
      <div className="container">
        {/* En-tête */}
        <div className="credits-header">
          <h1>Mon portefeuille de cœurs</h1>
          <div className="balance-card">
            <div className="balance-icon">💰</div>
            <div className="balance-info">
              <div className="balance-amount">{balance} ❤️</div>
              <div className="balance-label">Crédits disponibles</div>
            </div>
            <div className="balance-status">
              {user?.userType === 'SECONDARY' 
                ? 'Peut acheter des crédits'
                : 'Crédits initiaux uniquement'}
            </div>
          </div>
        </div>

        {/* Offres */}
        <div className="offers-section">
          <h2>Offres de rechargement</h2>
          <div className="offers-grid">
            {offers.map((offer) => (
              <div key={offer.id} className="offer-card">
                <div className="offer-header">
                  <div className="offer-hearts">{offer.heartsAmount} ❤️</div>
                  <div className="offer-badge">Meilleure offre</div>
                </div>
                
                <div className="offer-prices">
                  <div className="offer-price-cfa">
                    {offer.priceCFA.toLocaleString()} F CFA
                  </div>
                  <div className="offer-price-eur">
                    {offer.priceEUR} €
                  </div>
                </div>
                
                <div className="offer-description">
                  {offer.description}
                </div>
                
                <div className="offer-actions">
                  {user?.userType === 'SECONDARY' ? (
                    <>
                      <button
                        onClick={() => handleBuyCredits(offer)}
                        disabled={processing}
                        className="btn btn-primary btn-block"
                      >
                        {processing && selectedOffer?.id === offer.id ? (
                          <span className="processing">Traitement...</span>
                        ) : (
                          'Acheter maintenant'
                        )}
                      </button>
                      
                      {process.env.NODE_ENV === 'development' && (
                        <button
                          onClick={() => simulatePayment(offer)}
                          className="btn btn-outline btn-block"
                        >
                          Simuler paiement (dev)
                        </button>
                      )}
                    </>
                  ) : (
                    <button disabled className="btn btn-disabled btn-block">
                      Non disponible
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Méthodes de paiement */}
        <div className="payment-methods">
          <h3>Méthodes de paiement acceptées</h3>
          <div className="methods-grid">
            <div className="method-card">
              <div className="method-icon">📱</div>
              <div className="method-name">Orange Money</div>
            </div>
            <div className="method-card">
              <div className="method-icon">📱</div>
              <div className="method-name">MTN Money</div>
            </div>
            <div className="method-card">
              <div className="method-icon">💳</div>
              <div className="method-name">Carte bancaire</div>
            </div>
          </div>
        </div>

        {/* Historique */}
        <div className="transactions-section">
          <h2>Historique des transactions</h2>
          
          {transactions.length === 0 ? (
            <div className="empty-transactions">
              <p>Aucune transaction pour le moment</p>
            </div>
          ) : (
            <div className="transactions-table">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Montant</th>
                    <th>Type</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td>
                        {new Date(transaction.createdAt).toLocaleDateString()}
                      </td>
                      <td>{transaction.description}</td>
                      <td className={`amount ${transaction.amount > 0 ? 'positive' : 'negative'}`}>
                        {transaction.amount > 0 ? '+' : ''}{transaction.amount} ❤️
                      </td>
                      <td>
                        <span className={`transaction-type ${transaction.type.toLowerCase()}`}>
                          {transaction.type}
                        </span>
                      </td>
                      <td>
                        <span className={`status ${transaction.status?.toLowerCase()}`}>
                          {transaction.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="info-card">
          <h3>Comment fonctionnent les crédits ?</h3>
          <ul className="info-list">
            <li>💖 <strong>100 crédits offerts</strong> à l'inscription</li>
            <li>❤️ <strong>50 crédits</strong> pour liker un profil</li>
            <li>💬 <strong>500 crédits</strong> pour initier une discussion</li>
            <li>🔓 <strong>1000 crédits</strong> pour débloquer les infos personnelles</li>
            <li>📞 <strong>1500 crédits</strong> pour débloquer le numéro de téléphone</li>
            <li>✅ <strong>4500 crédits</strong> pour vérifier votre profil</li>
          </ul>
          <p className="info-note">
            Note : Seuls les Requérants Secondaires peuvent acheter des crédits.
            Les Requérants Principaux utilisent leur solde initial.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CreditsPage;