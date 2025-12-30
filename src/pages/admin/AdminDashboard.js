import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../api/adminAPI';
import '../../styles/components.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    pendingVerifications: 0,
    pendingReports: 0,
    totalRevenue: 0,
    newUsersToday: 0
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Dans un vrai projet, on appellerait l'API admin
      // Pour l'instant, on simule des données
      const mockStats = {
        totalUsers: 156,
        activeUsers: 142,
        pendingVerifications: 23,
        pendingReports: 8,
        totalRevenue: 245000,
        newUsersToday: 12
      };
      
      const mockRecentUsers = [
        { id: 1, email: 'user1@example.com', type: 'PRINCIPAL', joined: '2024-01-15' },
        { id: 2, email: 'user2@example.com', type: 'SECONDARY', joined: '2024-01-15' },
        { id: 3, email: 'user3@example.com', type: 'PRINCIPAL', joined: '2024-01-14' },
        { id: 4, email: 'user4@example.com', type: 'SECONDARY', joined: '2024-01-14' }
      ];
      
      const mockTransactions = [
        { id: 1, user: 'user2@example.com', amount: 10000, type: 'PURCHASE', date: '2024-01-15' },
        { id: 2, user: 'user4@example.com', amount: 5000, type: 'PURCHASE', date: '2024-01-15' },
        { id: 3, user: 'user6@example.com', amount: 2000, type: 'PURCHASE', date: '2024-01-14' }
      ];
      
      setStats(mockStats);
      setRecentUsers(mockRecentUsers);
      setRecentTransactions(mockTransactions);
    } catch (err) {
      setError('Erreur lors du chargement du tableau de bord');
    } finally {
      setLoading(false);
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
    <div className="admin-dashboard">
      <div className="container">
        {/* En-tête */}
        <div className="admin-header">
          <h1>Tableau de bord Administrateur</h1>
          <div className="admin-actions">
            <Link to="/admin/users" className="btn btn-primary">
              👥 Gestion utilisateurs
            </Link>
            <Link to="/admin/verifications" className="btn btn-secondary">
              ✅ Vérifications en attente ({stats.pendingVerifications})
            </Link>
            <Link to="/admin/reports" className="btn btn-warning">
              ⚠️ Signalements ({stats.pendingReports})
            </Link>
          </div>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {/* Statistiques principales */}
        <div className="stats-grid">
          <div className="stat-card stat-card-primary">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalUsers}</div>
              <div className="stat-label">Utilisateurs total</div>
            </div>
          </div>
          
          <div className="stat-card stat-card-success">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <div className="stat-number">{stats.activeUsers}</div>
              <div className="stat-label">Utilisateurs actifs</div>
            </div>
          </div>
          
          <div className="stat-card stat-card-warning">
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <div className="stat-number">{stats.pendingVerifications}</div>
              <div className="stat-label">Vérifications en attente</div>
            </div>
          </div>
          
          <div className="stat-card stat-card-danger">
            <div className="stat-icon">⚠️</div>
            <div className="stat-content">
              <div className="stat-number">{stats.pendingReports}</div>
              <div className="stat-label">Signalements</div>
            </div>
          </div>
          
          <div className="stat-card stat-card-info">
            <div className="stat-icon">💰</div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalRevenue.toLocaleString()} F CFA</div>
              <div className="stat-label">Revenus total</div>
            </div>
          </div>
          
          <div className="stat-card stat-card-secondary">
            <div className="stat-icon">📈</div>
            <div className="stat-content">
              <div className="stat-number">+{stats.newUsersToday}</div>
              <div className="stat-label">Nouveaux utilisateurs (24h)</div>
            </div>
          </div>
        </div>

        {/* Contenu en deux colonnes */}
        <div className="admin-content-grid">
          {/* Colonne gauche */}
          <div className="admin-column">
            {/* Utilisateurs récents */}
            <div className="admin-card">
              <div className="admin-card-header">
                <h3>Utilisateurs récents</h3>
                <Link to="/admin/users" className="btn btn-text">
                  Voir tous →
                </Link>
              </div>
              
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Type</th>
                      <th>Date d'inscription</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentUsers.map(user => (
                      <tr key={user.id}>
                        <td>{user.email}</td>
                        <td>
                          <span className={`user-type-badge ${user.type.toLowerCase()}`}>
                            {user.type === 'PRINCIPAL' ? 'Principal' : 'Secondaire'}
                          </span>
                        </td>
                        <td>{user.joined}</td>
                        <td>
                          <Link to={`/admin/users/${user.id}`} className="btn-action">
                            👁️ Voir
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Transactions récentes */}
            <div className="admin-card">
              <div className="admin-card-header">
                <h3>Transactions récentes</h3>
                <Link to="/admin/transactions" className="btn btn-text">
                  Voir toutes →
                </Link>
              </div>
              
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Utilisateur</th>
                      <th>Montant</th>
                      <th>Type</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.map(transaction => (
                      <tr key={transaction.id}>
                        <td>{transaction.user}</td>
                        <td className="amount-positive">
                          +{transaction.amount.toLocaleString()} ❤️
                        </td>
                        <td>{transaction.type}</td>
                        <td>{transaction.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Colonne droite */}
          <div className="admin-column">
            {/* Actions rapides */}
            <div className="admin-card">
              <div className="admin-card-header">
                <h3>Actions rapides</h3>
              </div>
              
              <div className="quick-actions">
                <button className="quick-action-btn">
                  <span className="action-icon">👤</span>
                  <span className="action-text">Ajouter un utilisateur</span>
                </button>
                
                <button className="quick-action-btn">
                  <span className="action-icon">📊</span>
                  <span className="action-text">Générer un rapport</span>
                </button>
                
                <button className="quick-action-btn">
                  <span className="action-icon">⚙️</span>
                  <span className="action-text">Paramètres système</span>
                </button>
                
                <button className="quick-action-btn">
                  <span className="action-icon">📧</span>
                  <span className="action-text">Envoyer une notification</span>
                </button>
                
                <button className="quick-action-btn">
                  <span className="action-icon">🔧</span>
                  <span className="action-text">Maintenance</span>
                </button>
              </div>
            </div>

            {/* Alertes */}
            <div className="admin-card">
              <div className="admin-card-header">
                <h3>Alertes système</h3>
              </div>
              
              <div className="alerts-list">
                <div className="alert-item alert-warning">
                  <span className="alert-icon">⚠️</span>
                  <div className="alert-content">
                    <strong>{stats.pendingVerifications} vérifications en attente</strong>
                    <p>Besoin d'attention immédiate</p>
                  </div>
                </div>
                
                <div className="alert-item alert-danger">
                  <span className="alert-icon">🚨</span>
                  <div className="alert-content">
                    <strong>{stats.pendingReports} signalements non traités</strong>
                    <p>À traiter dans les 24h</p>
                  </div>
                </div>
                
                <div className="alert-item alert-info">
                  <span className="alert-icon">💾</span>
                  <div className="alert-content">
                    <strong>Sauvegarde automatique</strong>
                    <p>Prochaine sauvegarde: 02:00</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Statistiques rapides */}
            <div className="admin-card">
              <div className="admin-card-header">
                <h3>Statistiques rapides</h3>
              </div>
              
              <div className="mini-stats">
                <div className="mini-stat">
                  <div className="mini-stat-number">78%</div>
                  <div className="mini-stat-label">Taux de remplissage profil</div>
                </div>
                
                <div className="mini-stat">
                  <div className="mini-stat-number">42</div>
                  <div className="mini-stat-label">Matches aujourd'hui</div>
                </div>
                
                <div className="mini-stat">
                  <div className="mini-stat-number">15</div>
                  <div className="mini-stat-label">Discussions initiées</div>
                </div>
                
                <div className="mini-stat">
                  <div className="mini-stat-number">89%</div>
                  <div className="mini-stat-label">Satisfaction utilisateurs</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;