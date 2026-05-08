import axios from 'axios';

// Configuração base da API
const API_BASE_URL = 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Serviços de Autenticação
export const authService = {
  // Login do usuário
  async login(username, password) {
    try {
      const response = await api.post('/auth', {
        username,
        password
      });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao fazer login'
      };
    }
  },

  // Registro de novo usuário
  async register(username, password) {
    try {
      const response = await api.post('/user', {
        username,
        password
      });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao criar usuário'
      };
    }
  }
};

// Serviços de Cálculo de Água
export const waterService = {
  // Calcular consumo de água
  async calculateWater(userData) {
    try {
      const response = await api.post('/water-calculation', userData);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao calcular consumo de água'
      };
    }
  },

  // Buscar histórico do usuário (quando implementado no backend)
  async getUserResults(userId) {
    try {
      const response = await api.get(`/user/${userId}/results`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao buscar histórico'
      };
    }
  }
};

// Serviços de Admin
export const adminService = {
  // Listar todos os usuários
  async getAllUsers() {
    try {
      const response = await api.get('/admin/users');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao buscar usuários'
      };
    }
  },

  // Listar todos os resultados
  async getAllResults() {
    try {
      const response = await api.get('/admin/results');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao buscar resultados'
      };
    }
  }
};

export default api;
