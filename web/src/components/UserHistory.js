import React, { useState, useEffect } from 'react';
import { waterService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const UserHistory = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadHistory();
  }, [user.user_id]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const response = await waterService.getUserResults(user.user_id);
      
      if (response.success) {
        setHistory(response.data || []);
      } else {
        setError(response.error);
      }
    } catch (error) {
      setError('Erro ao carregar histórico');
    } finally {
      setLoading(false);
    }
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

  if (loading) {
    return (
      <div className="history-container">
        <div className="loading-message">
          <div className="loading-spinner"></div>
          <p>Carregando histórico...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="history-container">
        <div className="error-message">
          {error}
        </div>
        <button 
          className="dashboard-button secondary"
          onClick={loadHistory}
        >
          Tentar Novamente
        </button>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="history-container">
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <h3>Nenhum cálculo encontrado</h3>
          <p>Você ainda não fez nenhum cálculo de consumo de água.</p>
          <p>Use a calculadora para começar!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="history-container">
      <div className="history-header">
        <h2>📊 Meu Histórico</h2>
        <p>Seus últimos cálculos de consumo de água</p>
      </div>

      <div className="history-list">
        {history.map((item, index) => {
          const imcInfo = getIMCCategory(item.imc);
          
          return (
            <div key={item.id || index} className="history-item">
              <div className="history-item-header">
                <h3>{item.name}</h3>
                <span className="history-date">
                  {formatDate(item.created_at)}
                </span>
              </div>
              
              <div className="history-item-content">
                <div className="history-row">
                  <div className="history-data">
                    <span className="label">Idade:</span>
                    <span className="value">{item.age} anos</span>
                  </div>
                  <div className="history-data">
                    <span className="label">Altura:</span>
                    <span className="value">{item.height}m</span>
                  </div>
                  <div className="history-data">
                    <span className="label">Peso:</span>
                    <span className="value">{item.weight}kg</span>
                  </div>
                </div>
                
                <div className="history-row">
                  <div className="history-data imc">
                    <span className="label">IMC:</span>
                    <span 
                      className="value imc-value"
                      style={{ color: imcInfo.color }}
                    >
                      {item.imc.toFixed(2)}
                    </span>
                    <span 
                      className="imc-category"
                      style={{ color: imcInfo.color }}
                    >
                      {imcInfo.category}
                    </span>
                  </div>
                </div>
                
                <div className="history-water">
                  <span className="water-label">Consumo Recomendado:</span>
                  <span className="water-value">
                    {(item.water_consumption / 1000).toFixed(2)}L/dia
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      <button 
        className="dashboard-button secondary"
        onClick={loadHistory}
      >
        🔄 Atualizar
      </button>
    </div>
  );
};

export default UserHistory;
