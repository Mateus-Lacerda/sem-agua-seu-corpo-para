import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import './Auth.css';

const Register = ({ onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setSuccess('');
  };

  const validateForm = () => {
    if (formData.username.length < 3) {
      setError('Usuário deve ter pelo menos 3 caracteres');
      return false;
    }
    
    if (formData.password.length < 4) {
      setError('Senha deve ter pelo menos 4 caracteres');
      return false;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError('Senhas não coincidem');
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
      const result = await authService.register(formData.username, formData.password);
      
      if (result.success) {
        setSuccess('Conta criada com sucesso! Fazendo login...');
        
        // Fazer login automático após registro
        setTimeout(async () => {
          const loginResult = await authService.login(formData.username, formData.password);
          if (loginResult.success) {
            const userData = {
              user_id: loginResult.data.user_id || result.data.user_id,
              username: formData.username,
              is_admin: false
            };
            login(userData);
          }
        }, 1000);
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>💧 Criar Conta</h1>
          <p>Registre-se para começar a monitorar seu consumo de água</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
          
          {success && (
            <div className="success-message">
              {success}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="username">Usuário</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Escolha um nome de usuário"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Senha</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Crie uma senha"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirmar Senha</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirme sua senha"
              required
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            className="auth-button primary"
            disabled={loading}
          >
            {loading ? 'Criando...' : 'Criar Conta'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Já tem uma conta?</p>
          <button 
            type="button" 
            className="auth-button secondary"
            onClick={onSwitchToLogin}
            disabled={loading}
          >
            Fazer Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;
