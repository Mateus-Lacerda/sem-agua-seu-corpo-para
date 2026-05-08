import React, { useState, useEffect } from 'react';
import { adminService } from '../services/api';
import './Dashboard.css';

const AdminPanel = () => {
  const [activeView, setActiveView] = useState('users');
  const [users, setUsers] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCalculations: 0,
    avgIMC: 0,
    avgWaterConsumption: 0
  });

  useEffect(() => {
    if (activeView === 'users') {
      loadUsers();
    } else if (activeView === 'results') {
      loadResults();
    }
  }, [activeView]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminService.getAllUsers();
      
      if (response.success) {
        setUsers(response.data || []);
        calculateStats(response.data || [], results);
      } else {
        setError(response.error);
      }
    } catch (error) {
      setError('Erro ao carregar usuários');
    } finally {
      setLoading(false);
    }
  };

  const loadResults = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminService.getAllResults();
      
      if (response.success) {
        setResults(response.data || []);
        calculateStats(users, response.data || []);
      } else {
        setError(response.error);
      }
    } catch (error) {
      setError('Erro ao carregar resultados');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (usersData, resultsData) => {
    const totalUsers = usersData.length;
    const totalCalculations = resultsData.length;
    
    let avgIMC = 0;
    let avgWaterConsumption = 0;
    
    if (totalCalculations > 0) {
      const totalIMC = resultsData.reduce((sum, result) => sum + (result.imc || 0), 0);
      const totalWater = resultsData.reduce((sum, result) => sum + (result.water_consumption || 0), 0);
      
      avgIMC = totalIMC / totalCalculations;
      avgWaterConsumption = totalWater / totalCalculations;
    }
    
    setStats({
      totalUsers,
      totalCalculations,
      avgIMC,
      avgWaterConsumption
    });
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Data inválida';
    }
  };

  const getIMCCategory = (imc) => {
    if (imc < 18.5) return { category: 'Abaixo do peso', color: '#3498db' };
    if (imc < 25) return { category: 'Peso normal', color: '#27ae60' };
    if (imc < 30) return { category: 'Sobrepeso', color: '#f39c12' };
    return { category: 'Obesidade', color: '#e74c3c' };
  };

  const renderStats = () => (
    <div className="admin-stats">
      <div className="stat-card">
        <div className="stat-icon">👥</div>
        <div className="stat-content">
          <div className="stat-number">{stats.totalUsers}</div>
          <div className="stat-label">Usuários</div>
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-icon">📊</div>
        <div className="stat-content">
          <div className="stat-number">{stats.totalCalculations}</div>
          <div className="stat-label">Cálculos</div>
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-icon">⚖️</div>
        <div className="stat-content">
          <div className="stat-number">{stats.avgIMC.toFixed(1)}</div>
          <div className="stat-label">IMC Médio</div>
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-icon">💧</div>
        <div className="stat-content">
          <div className="stat-number">{(stats.avgWaterConsumption / 1000).toFixed(1)}L</div>
          <div className="stat-label">Água Média</div>
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="admin-section">
      <div className="section-header">
        <h3>👥 Usuários Cadastrados</h3>
        <button 
          className="dashboard-button secondary small"
          onClick={loadUsers}
          disabled={loading}
        >
          🔄 Atualizar
        </button>
      </div>
      
      {users.length === 0 ? (
        <div className="empty-state">
          <p>Nenhum usuário encontrado</p>
        </div>
      ) : (
        <div className="admin-list">
          {users.map((user, index) => (
            <div key={user.user_id || index} className="admin-item">
              <div className="admin-item-header">
                <h4>{user.username}</h4>
                <span className="user-id">ID: {user.user_id}</span>
              </div>
              <div className="admin-item-content">
                <div className="admin-data">
                  <span className="label">Cálculos:</span>
                  <span className="value">{user.total_calculations || 0}</span>
                </div>
                {user.created_at && (
                  <div className="admin-data">
                    <span className="label">Cadastro:</span>
                    <span className="value">{formatDate(user.created_at)}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderResults = () => (
    <div className="admin-section">
      <div className="section-header">
        <h3>📊 Todos os Cálculos</h3>
        <button 
          className="dashboard-button secondary small"
          onClick={loadResults}
          disabled={loading}
        >
          🔄 Atualizar
        </button>
      </div>
      
      {results.length === 0 ? (
        <div className="empty-state">
          <p>Nenhum cálculo encontrado</p>
        </div>
      ) : (
        <div className="admin-list">
          {results.map((result, index) => {
            const imcInfo = getIMCCategory(result.imc);
            
            return (
              <div key={result.id || index} className="admin-item">
                <div className="admin-item-header">
                  <h4>{result.name}</h4>
                  <span className="user-info">
                    {result.username} (ID: {result.user_id})
                  </span>
                </div>
                
                <div className="admin-item-content">
                  <div className="admin-row">
                    <div className="admin-data">
                      <span className="label">Idade:</span>
                      <span className="value">{result.age} anos</span>
                    </div>
                    <div className="admin-data">
                      <span className="label">Altura:</span>
                      <span className="value">{result.height}m</span>
                    </div>
                    <div className="admin-data">
                      <span className="label">Peso:</span>
                      <span className="value">{result.weight}kg</span>
                    </div>
                  </div>
                  
                  <div className="admin-row">
                    <div className="admin-data imc">
                      <span className="label">IMC:</span>
                      <span 
                        className="value imc-value"
                        style={{ color: imcInfo.color }}
                      >
                        {result.imc.toFixed(2)}
                      </span>
                      <span 
                        className="imc-category"
                        style={{ color: imcInfo.color }}
                      >
                        {imcInfo.category}
                      </span>
                    </div>
                  </div>
                  
                  <div className="admin-water">
                    <span className="water-label">Água:</span>
                    <span className="water-value">
                      {(result.water_consumption / 1000).toFixed(2)}L/dia
                    </span>
                  </div>
                  
                  {result.created_at && (
                    <div className="admin-date">
                      <span className="date-label">Data:</span>
                      <span className="date-value">{formatDate(result.created_at)}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h2>⚙️ Painel Administrativo</h2>
        <p>Gerencie usuários e visualize estatísticas</p>
      </div>

      {renderStats()}

      <div className="admin-nav">
        <button 
          className={`nav-tab ${activeView === 'users' ? 'active' : ''}`}
          onClick={() => setActiveView('users')}
        >
          <span className="tab-icon">👥</span>
          <span className="tab-text">Usuários</span>
        </button>
        
        <button 
          className={`nav-tab ${activeView === 'results' ? 'active' : ''}`}
          onClick={() => setActiveView('results')}
        >
          <span className="tab-icon">📊</span>
          <span className="tab-text">Cálculos</span>
        </button>
      </div>

      <div className="admin-content">
        {loading && (
          <div className="loading-message">
            <div className="loading-spinner"></div>
            <p>Carregando dados...</p>
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {activeView === 'users' && renderUsers()}
            {activeView === 'results' && renderResults()}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
