import React, { useState } from 'react';
import { waterService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const WaterCalculator = ({ onCalculationComplete }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    height: '',
    weight: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Nome é obrigatório');
      return false;
    }
    
    const age = parseInt(formData.age);
    if (!age || age < 1 || age > 120) {
      setError('Idade deve estar entre 1 e 120 anos');
      return false;
    }
    
    const height = parseFloat(formData.height);
    if (!height || height < 0.5 || height > 3.0) {
      setError('Altura deve estar entre 0.5m e 3.0m');
      return false;
    }
    
    const weight = parseFloat(formData.weight);
    if (!weight || weight < 10 || weight > 500) {
      setError('Peso deve estar entre 10kg e 500kg');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      const calculationData = {
        name: formData.name.trim(),
        age: parseInt(formData.age),
        height: parseFloat(formData.height),
        weight: parseFloat(formData.weight),
        user_id: user.user_id
      };

      const response = await waterService.calculateWater(calculationData);
      
      if (response.success) {
        setResult(response.data);
        if (onCalculationComplete) {
          onCalculationComplete(response.data);
        }
        // Limpar formulário após sucesso
        setFormData({
          name: '',
          age: '',
          height: '',
          weight: ''
        });
      } else {
        setError(response.error);
      }
    } catch (error) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const resetResult = () => {
    setResult(null);
  };

  if (result) {
    return (
      <div className="calculator-container">
        <div className="result-card">
          <div className="result-header">
            <h2>🎉 Resultado do Cálculo</h2>
          </div>
          
          <div className="result-content">
            <div className="result-item">
              <span className="label">Nome:</span>
              <span className="value">{result.name}</span>
            </div>
            
            <div className="result-item">
              <span className="label">Idade:</span>
              <span className="value">{result.age} anos</span>
            </div>
            
            <div className="result-item">
              <span className="label">Altura:</span>
              <span className="value">{result.height}m</span>
            </div>
            
            <div className="result-item">
              <span className="label">Peso:</span>
              <span className="value">{result.weight}kg</span>
            </div>
            
            <div className="result-item highlight">
              <span className="label">IMC:</span>
              <span className="value">{result.imc.toFixed(2)}</span>
            </div>
            
            <div className="result-main">
              <div className="water-consumption">
                <span className="water-label">Consumo Recomendado de Água:</span>
                <span className="water-value">
                  {(result.water_consumption / 1000).toFixed(2)}L
                </span>
                <span className="water-subtitle">por dia</span>
              </div>
            </div>
          </div>
          
          <button 
            className="dashboard-button primary"
            onClick={resetResult}
          >
            Fazer Novo Cálculo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="calculator-container">
      <div className="calculator-card">
        <div className="calculator-header">
          <h2>💧 Calculadora de Água</h2>
          <p>Preencha seus dados para descobrir quanto de água você deve beber por dia</p>
        </div>

        <form onSubmit={handleSubmit} className="calculator-form">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="name">Nome Completo</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Digite o nome"
              required
              disabled={loading}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="age">Idade</label>
              <input
                type="number"
                id="age"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder="Ex: 25"
                min="1"
                max="120"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="height">Altura (m)</label>
              <input
                type="number"
                id="height"
                name="height"
                value={formData.height}
                onChange={handleChange}
                placeholder="Ex: 1.75"
                step="0.01"
                min="0.5"
                max="3.0"
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="weight">Peso (kg)</label>
            <input
              type="number"
              id="weight"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              placeholder="Ex: 70"
              step="0.1"
              min="10"
              max="500"
              required
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            className="dashboard-button primary"
            disabled={loading}
          >
            {loading ? 'Calculando...' : 'Calcular Consumo de Água'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default WaterCalculator;
