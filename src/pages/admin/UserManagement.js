import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../styles/components.css';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const usersPerPage = 10;

  useEffect(() => {
    // Simuler le chargement des utilisateurs
    setTimeout(() => {
      const mockUsers = Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        email: `user${i + 1}@example.com`,
        username: `user${i + 1}`,
        type: i % 3 === 0 ? 'PRINCIPAL' : i % 3 === 1 ? 'SECONDARY' : 'ADMIN',
        status: i % 4 === 0 ? 'PENDING' : i % 4 === 1 ? 'ACTIVE' : i % 4 === 2 ? 'SUSPENDED' : 'DELETED',
        isVerified: i % 2 === 0,
        creditBalance: Math.floor(Math.random() * 10000),
        createdAt: '2024-01-' + (15 + (i % 10)),
        lastLogin: '2024-01-' + (20 + (i % 5))
      }));
      
      setUsers(mockUsers);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredUsers = users.filter(user => {
    // Filtre par recherche
    const matchesSearch = 
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filtre par type
    const matchesFilter = 
      filter === 'all' || 
      (filter === 'principal' && user.type === 'PRINCIPAL') ||
      (filter === 'secondary' && user.type === 'SECONDARY') ||
      (filter === 'admin' && user.type === 'ADMIN') ||
      (filter === 'pending' && user.status === 'PENDING') ||
      (filter === 'active' && user.status === 'ACTIVE') ||
      (filter === 'suspended' && user.status === 'SUSPENDED') ||
      (filter === 'verified' && user.isVerified) ||
      (filter === 'unverified' && !user.isVerified);
    
    return matchesSearch && matchesFilter;
  });

  // Pagination
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  const handleSelectUser = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === currentUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(currentUsers.map(user => user.id));
    }
  };

  const handleBulkAction = (action) => {
    if (selectedUsers.length === 0) {
      alert('Veuillez sélectionner au moins un utilisateur');
      return;
    }

    if (action === 'delete' && !window.confirm(`Supprimer ${selectedUsers.length} utilisateur(s) ?`)) {
      return;
    }

    if (action === 'suspend' && !window.confirm(`Suspendre ${selectedUsers.length} utilisateur(s) ?`)) {
      return;
    }

    // Ici, on ferait l'appel API
    console.log(`${action} pour les utilisateurs:`, selectedUsers);
    
    // Pour l'exemple, on met à jour localement
    setUsers(prev => prev.map(user => 
      selectedUsers.includes(user.id)
        ? { ...user, status: action.toUpperCase() }
        : user
    ));
    
    setSelectedUsers([]);
    alert(`${selectedUsers.length} utilisateur(s) ${action} avec succès`);
  };

  const handleUserAction = (userId, action) => {
    const user = users.find(u => u.id === userId);
    
    if (action === 'delete' && !window.confirm(`Supprimer l'utilisateur ${user.email} ?`)) {
      return;
    }

    if (action === 'suspend' && !window.confirm(`Suspendre l'utilisateur ${user.email} ?`)) {
      return;
    }

    // Ici, on ferait l'appel API
    console.log(`${action} pour l'utilisateur ${userId}`);
    
    // Pour l'exemple, on met à jour localement
    setUsers(prev => prev.map(u => 
      u.id === userId
        ? { ...u, status: action.toUpperCase() }
        : u
    ));
    
    alert(`Utilisateur ${action} avec succès`);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="user-management">
      <div className="container">
        {/* En-tête */}
        <div className="admin-header">
          <h1>Gestion des utilisateurs</h1>
          <div className="admin-actions">
            <Link to="/admin/dashboard" className="btn btn-outline">
              ← Retour au dashboard
            </Link>
            <button className="btn btn-primary">
              + Ajouter un utilisateur
            </button>
          </div>
        </div>

        {/* Statistiques */}
        <div className="user-stats">
          <div className="stat-card">
            <div className="stat-number">{users.length}</div>
            <div className="stat-label">Utilisateurs total</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {users.filter(u => u.type === 'PRINCIPAL').length}
            </div>
            <div className="stat-label">Requérants Principaux</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {users.filter(u => u.type === 'SECONDARY').length}
            </div>
            <div className="stat-label">Requérants Secondaires</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {users.filter(u => u.isVerified).length}
            </div>
            <div className="stat-label">Profils vérifiés</div>
          </div>
        </div>

        {/* Filtres et recherche */}
        <div className="filters-bar">
          <div className="search-box">
            <input
              type="text"
              placeholder="Rechercher par email ou nom..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <button className="search-btn">🔍</button>
          </div>

          <div className="filter-buttons">
            <select 
              value={filter} 
              onChange={(e) => setFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">Tous les utilisateurs</option>
              <option value="principal">Requérants Principaux</option>
              <option value="secondary">Requérants Secondaires</option>
              <option value="admin">Administrateurs</option>
              <option value="pending">En attente</option>
              <option value="active">Actifs</option>
              <option value="suspended">Suspendus</option>
              <option value="verified">Vérifiés</option>
              <option value="unverified">Non vérifiés</option>
            </select>
          </div>

          <div className="bulk-actions">
            <span className="selected-count">
              {selectedUsers.length} sélectionné(s)
            </span>
            <button 
              onClick={() => handleBulkAction('activate')}
              className="btn btn-success btn-sm"
              disabled={selectedUsers.length === 0}
            >
              Activer
            </button>
            <button 
              onClick={() => handleBulkAction('suspend')}
              className="btn btn-warning btn-sm"
              disabled={selectedUsers.length === 0}
            >
              Suspendre
            </button>
            <button 
              onClick={() => handleBulkAction('delete')}
              className="btn btn-danger btn-sm"
              disabled={selectedUsers.length === 0}
            >
              Supprimer
            </button>
          </div>
        </div>

        {/* Tableau des utilisateurs */}
        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={selectedUsers.length === currentUsers.length && currentUsers.length > 0}
                    onChange={handleSelectAll}
                  />
                </th>
                <th>ID</th>
                <th>Email</th>
                <th>Type</th>
                <th>Statut</th>
                <th>Vérifié</th>
                <th>Crédits</th>
                <th>Inscription</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentUsers.map(user => (
                <tr key={user.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user.id)}
                      onChange={() => handleSelectUser(user.id)}
                    />
                  </td>
                  <td>{user.id}</td>
                  <td>
                    <div className="user-email">
                      {user.email}
                      <div className="user-username">{user.username}</div>
                    </div>
                  </td>
                  <td>
                    <span className={`user-type-badge ${user.type.toLowerCase()}`}>
                      {user.type === 'PRINCIPAL' ? 'Principal' : 
                       user.type === 'SECONDARY' ? 'Secondaire' : 'Admin'}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${user.status.toLowerCase()}`}>
                      {user.status === 'PENDING' ? 'En attente' :
                       user.status === 'ACTIVE' ? 'Actif' :
                       user.status === 'SUSPENDED' ? 'Suspendu' : 'Supprimé'}
                    </span>
                  </td>
                  <td>
                    {user.isVerified ? (
                      <span className="verified-badge">✅</span>
                    ) : (
                      <span className="unverified-badge">❌</span>
                    )}
                  </td>
                  <td>
                    <span className="credit-amount">
                      {user.creditBalance.toLocaleString()} ❤️
                    </span>
                  </td>
                  <td>{user.createdAt}</td>
                  <td>
                    <div className="user-actions">
                      <Link 
                        to={`/admin/users/${user.id}`}
                        className="btn-action btn-view"
                        title="Voir détails"
                      >
                        👁️
                      </Link>
                      
                      <button
                        onClick={() => handleUserAction(user.id, 'edit')}
                        className="btn-action btn-edit"
                        title="Modifier"
                      >
                        ✏️
                      </button>
                      
                      {user.status === 'ACTIVE' && (
                        <button
                          onClick={() => handleUserAction(user.id, 'suspend')}
                          className="btn-action btn-suspend"
                          title="Suspendre"
                        >
                          ⏸️
                        </button>
                      )}
                      
                      {user.status === 'SUSPENDED' && (
                        <button
                          onClick={() => handleUserAction(user.id, 'activate')}
                          className="btn-action btn-activate"
                          title="Activer"
                        >
                          ▶️
                        </button>
                      )}
                      
                      <button
                        onClick={() => handleUserAction(user.id, 'delete')}
                        className="btn-action btn-delete"
                        title="Supprimer"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="pagination-btn"
            >
              ← Précédent
            </button>
            
            <div className="page-numbers">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(page => 
                  page === 1 || 
                  page === totalPages || 
                  (page >= currentPage - 2 && page <= currentPage + 2)
                )
                .map((page, index, array) => (
                  <React.Fragment key={page}>
                    {index > 0 && page - array[index - 1] > 1 && (
                      <span className="page-dots">...</span>
                    )}
                    <button
                      onClick={() => setCurrentPage(page)}
                      className={`page-number ${currentPage === page ? 'active' : ''}`}
                    >
                      {page}
                    </button>
                  </React.Fragment>
                ))}
            </div>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="pagination-btn"
            >
              Suivant →
            </button>
          </div>
        )}

        {/* Info */}
        <div className="table-info">
          <p>
            Affichage de {indexOfFirstUser + 1} à {Math.min(indexOfLastUser, filteredUsers.length)} 
            sur {filteredUsers.length} utilisateur(s)
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;