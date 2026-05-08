import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import WaterCalculator from './WaterCalculator';
import UserHistory from './UserHistory';
import AdminPanel from './AdminPanel';
import './Dashboard.css';

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('calculator');
  const [refreshHistory, setRefreshHistory] = useState(0);

  const handleCalculationComplete = (result) => {
    // Atualizar histórico quando um novo cálculo for feito
    setRefreshHistory(prev => prev + 1);
    // Mudar para aba de histórico para mostrar o novo resultado
    setTimeout(() => {
      setActiveTab('history');
    }, 2000);
  };

  const handleLogout = () => {
    if (window.confirm('Tem certeza que deseja sair?')) {
      logout();
    }
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <div className="user-info">
          <h1>Olá, {user.username}! 👋</h1>
          <p>Monitore seu consumo ideal de água</p>
        </div>
        <button 
          className="logout-button"
          onClick={handleLogout}
          title="Sair"
        >
          🚪
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="dashboard-nav">
        <button 
          className={`nav-tab ${activeTab === 'calculator' ? 'active' : ''}`}
          onClick={() => setActiveTab('calculator')}
        >
          <span className="tab-icon">💧</span>
          <span className="tab-text">Calculadora</span>
        </button>
        
        <button 
          className={`nav-tab ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <span className="tab-icon">📊</span>
          <span className="tab-text">Histórico</span>
        </button>
        
        {user.is_admin && (
          <button 
            className={`nav-tab ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin')}
          >
            <span className="tab-icon">⚙️</span>
            <span className="tab-text">Admin</span>
          </button>
        )}
      </div>

      {/* Content */}
      <div className="dashboard-content">
        {activeTab === 'calculator' && (
          <WaterCalculator onCalculationComplete={handleCalculationComplete} />
        )}
        
        {activeTab === 'history' && (
          <UserHistory key={refreshHistory} />
        )}
        
        {activeTab === 'admin' && user.is_admin && (
          <AdminPanel />
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
