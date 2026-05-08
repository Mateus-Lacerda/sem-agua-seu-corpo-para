// Aplicação Sem Água Seu Corpo Para - Frontend
const { useState, useEffect, createContext, useContext } = React;

// Configuração da API
const API_BASE_URL = 'http://localhost:8080/api';

// Serviços de API
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const authService = {
  async login(username, password) {
    try {
      const response = await api.post('/auth', { username, password });
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Erro ao fazer login' };
    }
  },

  async register(username, password) {
    try {
      const response = await api.post('/user', { username, password });
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Erro ao criar usuário' };
    }
  }
};

const waterService = {
  async calculateWater(userData) {
    try {
      const response = await api.post('/water-calculation', userData);
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Erro ao calcular consumo de água' };
    }
  },

  async getUserResults(userId) {
    try {
      console.log('Fazendo requisição para:', `/user/${userId}/results`);
      const response = await api.get(`/user/${userId}/results`);
      console.log('Resposta da API getUserResults:', response);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Erro na API getUserResults:', error);
      if (error.response?.status === 404) {
        return { success: true, data: [] }; // Usuário sem histórico
      }
      return {
        success: false,
        error: error.response?.data?.message || `Erro ao buscar histórico (${error.response?.status || 'conexão'})`
      };
    }
  }
};

const adminService = {
  async getAllUsers() {
    try {
      console.log('Fazendo requisição admin para: /admin/users');
      const response = await api.get('/admin/users', {
        auth: {
          username: 'admin',
          password: 'admin'
        }
      });
      console.log('Resposta getAllUsers:', response);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Erro getAllUsers:', error);
      return {
        success: false,
        error: error.response?.data?.message || `Erro ao buscar usuários (${error.response?.status || 'conexão'})`
      };
    }
  },

  async getAllResults() {
    try {
      console.log('Fazendo requisição admin para: /admin/results');
      const response = await api.get('/admin/results', {
        auth: {
          username: 'admin',
          password: 'admin'
        }
      });
      console.log('Resposta getAllResults:', response);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Erro getAllResults:', error);
      return {
        success: false,
        error: error.response?.data?.message || `Erro ao buscar resultados (${error.response?.status || 'conexão'})`
      };
    }
  }
};

// Context de Autenticação
const AuthContext = createContext();

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Erro ao carregar dados do usuário:', error);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const isAuthenticated = () => user !== null;
  const isAdmin = () => user && user.is_admin === true;

  const value = {
    user,
    login,
    logout,
    isAuthenticated,
    isAdmin,
    loading
  };

  return React.createElement(AuthContext.Provider, { value }, children);
};

// Componente de Login
const Login = ({ onSwitchToRegister }) => {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await authService.login(formData.username, formData.password);
      
      if (result.success) {
        const userData = {
          user_id: result.data.user_id || 1,
          username: formData.username,
          is_admin: formData.username === 'admin'
        };
        login(userData);
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return React.createElement('div', { className: 'auth-container' },
    React.createElement('div', { className: 'auth-card' },
      React.createElement('div', { className: 'auth-header' },
        React.createElement('h1', null, '💧 Sem Água Seu Corpo Para'),
        React.createElement('p', null, 'Faça login para calcular seu consumo ideal de água')
      ),
      React.createElement('form', { onSubmit: handleSubmit, className: 'auth-form' },
        error && React.createElement('div', { className: 'error-message' }, error),
        React.createElement('div', { className: 'form-group' },
          React.createElement('label', { htmlFor: 'username' }, 'Usuário'),
          React.createElement('input', {
            type: 'text',
            id: 'username',
            name: 'username',
            value: formData.username,
            onChange: handleChange,
            placeholder: 'Digite seu usuário',
            required: true,
            disabled: loading
          })
        ),
        React.createElement('div', { className: 'form-group' },
          React.createElement('label', { htmlFor: 'password' }, 'Senha'),
          React.createElement('input', {
            type: 'password',
            id: 'password',
            name: 'password',
            value: formData.password,
            onChange: handleChange,
            placeholder: 'Digite sua senha',
            required: true,
            disabled: loading
          })
        ),
        React.createElement('button', {
          type: 'submit',
          className: 'auth-button primary',
          disabled: loading
        }, loading ? 'Entrando...' : 'Entrar')
      ),
      React.createElement('div', { className: 'auth-footer' },
        React.createElement('p', null, 'Não tem uma conta?'),
        React.createElement('button', {
          type: 'button',
          className: 'auth-button secondary',
          onClick: onSwitchToRegister,
          disabled: loading
        }, 'Criar Conta')
      ),
      React.createElement('div', { className: 'admin-info' },
        React.createElement('small', null, '💡 Dica: Use "admin" como usuário para acessar o painel administrativo')
      )
    )
  );
};

// Componente de Registro
const Register = ({ onSwitchToLogin }) => {
  const [formData, setFormData] = useState({ username: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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
    
    if (!validateForm()) return;
    
    setLoading(true);
    setError('');

    try {
      const result = await authService.register(formData.username, formData.password);
      
      if (result.success) {
        setSuccess('Conta criada com sucesso! Fazendo login...');
        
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

  return React.createElement('div', { className: 'auth-container' },
    React.createElement('div', { className: 'auth-card' },
      React.createElement('div', { className: 'auth-header' },
        React.createElement('h1', null, '💧 Criar Conta'),
        React.createElement('p', null, 'Registre-se para começar a monitorar seu consumo de água')
      ),
      React.createElement('form', { onSubmit: handleSubmit, className: 'auth-form' },
        error && React.createElement('div', { className: 'error-message' }, error),
        success && React.createElement('div', { className: 'success-message' }, success),
        React.createElement('div', { className: 'form-group' },
          React.createElement('label', { htmlFor: 'username' }, 'Usuário'),
          React.createElement('input', {
            type: 'text',
            id: 'username',
            name: 'username',
            value: formData.username,
            onChange: handleChange,
            placeholder: 'Escolha um nome de usuário',
            required: true,
            disabled: loading
          })
        ),
        React.createElement('div', { className: 'form-group' },
          React.createElement('label', { htmlFor: 'password' }, 'Senha'),
          React.createElement('input', {
            type: 'password',
            id: 'password',
            name: 'password',
            value: formData.password,
            onChange: handleChange,
            placeholder: 'Crie uma senha',
            required: true,
            disabled: loading
          })
        ),
        React.createElement('div', { className: 'form-group' },
          React.createElement('label', { htmlFor: 'confirmPassword' }, 'Confirmar Senha'),
          React.createElement('input', {
            type: 'password',
            id: 'confirmPassword',
            name: 'confirmPassword',
            value: formData.confirmPassword,
            onChange: handleChange,
            placeholder: 'Confirme sua senha',
            required: true,
            disabled: loading
          })
        ),
        React.createElement('button', {
          type: 'submit',
          className: 'auth-button primary',
          disabled: loading
        }, loading ? 'Criando...' : 'Criar Conta')
      ),
      React.createElement('div', { className: 'auth-footer' },
        React.createElement('p', null, 'Já tem uma conta?'),
        React.createElement('button', {
          type: 'button',
          className: 'auth-button secondary',
          onClick: onSwitchToLogin,
          disabled: loading
        }, 'Fazer Login')
      )
    )
  );
};

// Página de Autenticação
const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);

  return isLogin
    ? React.createElement(Login, { onSwitchToRegister: () => setIsLogin(false) })
    : React.createElement(Register, { onSwitchToLogin: () => setIsLogin(true) });
};

// Dashboard do Usuário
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

  return React.createElement('div', { className: 'dashboard-container' },
    React.createElement('div', { className: 'dashboard-header' },
      React.createElement('div', { className: 'user-info' },
        React.createElement('h1', null, `Olá, ${user.username}! 👋`),
        React.createElement('p', null, 'Monitore seu consumo ideal de água')
      ),
      React.createElement('button', {
        className: 'logout-button',
        onClick: handleLogout,
        title: 'Sair'
      }, '🚪')
    ),
    React.createElement('div', { className: 'dashboard-nav' },
      React.createElement('button', {
        className: `nav-tab ${activeTab === 'calculator' ? 'active' : ''}`,
        onClick: () => setActiveTab('calculator')
      },
        React.createElement('span', { className: 'tab-icon' }, '💧'),
        React.createElement('span', { className: 'tab-text' }, 'Calculadora')
      ),
      React.createElement('button', {
        className: `nav-tab ${activeTab === 'history' ? 'active' : ''}`,
        onClick: () => setActiveTab('history')
      },
        React.createElement('span', { className: 'tab-icon' }, '📊'),
        React.createElement('span', { className: 'tab-text' }, 'Histórico')
      ),
      user.is_admin && React.createElement('button', {
        className: `nav-tab ${activeTab === 'admin' ? 'active' : ''}`,
        onClick: () => setActiveTab('admin')
      },
        React.createElement('span', { className: 'tab-icon' }, '⚙️'),
        React.createElement('span', { className: 'tab-text' }, 'Admin')
      )
    ),
    React.createElement('div', { className: 'dashboard-content' },
      activeTab === 'calculator' && React.createElement(WaterCalculator, { onCalculationComplete: handleCalculationComplete }),
      activeTab === 'history' && React.createElement(UserHistory, { key: refreshHistory }),
      activeTab === 'admin' && user.is_admin && React.createElement(AdminPanel)
    )
  );
};

// Calculadora de Água
const WaterCalculator = ({ onCalculationComplete }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({ name: '', age: '', height: '', weight: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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

    if (!validateForm()) return;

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
        setFormData({ name: '', age: '', height: '', weight: '' });
      } else {
        setError(response.error);
      }
    } catch (error) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return React.createElement('div', { className: 'calculator-container' },
      React.createElement('div', { className: 'result-card' },
        React.createElement('div', { className: 'result-header' },
          React.createElement('h2', null, '🎉 Resultado do Cálculo')
        ),
        React.createElement('div', { className: 'result-content' },
          React.createElement('div', { className: 'result-item' },
            React.createElement('span', { className: 'label' }, 'Nome:'),
            React.createElement('span', { className: 'value' }, result.name)
          ),
          React.createElement('div', { className: 'result-item' },
            React.createElement('span', { className: 'label' }, 'Idade:'),
            React.createElement('span', { className: 'value' }, `${result.age} anos`)
          ),
          React.createElement('div', { className: 'result-item' },
            React.createElement('span', { className: 'label' }, 'Altura:'),
            React.createElement('span', { className: 'value' }, `${result.height}m`)
          ),
          React.createElement('div', { className: 'result-item' },
            React.createElement('span', { className: 'label' }, 'Peso:'),
            React.createElement('span', { className: 'value' }, `${result.weight}kg`)
          ),
          React.createElement('div', { className: 'result-item highlight' },
            React.createElement('span', { className: 'label' }, 'IMC:'),
            React.createElement('span', { className: 'value' }, result.imc.toFixed(2))
          ),
          React.createElement('div', { className: 'result-main' },
            React.createElement('div', { className: 'water-consumption' },
              React.createElement('span', { className: 'water-label' }, 'Consumo Recomendado de Água:'),
              React.createElement('span', { className: 'water-value' }, `${(result.water_consumption / 1000).toFixed(2)}L`),
              React.createElement('span', { className: 'water-subtitle' }, 'por dia')
            )
          )
        ),
        React.createElement('button', {
          className: 'dashboard-button primary',
          onClick: () => setResult(null)
        }, 'Fazer Novo Cálculo')
      )
    );
  }

  return React.createElement('div', { className: 'calculator-container' },
    React.createElement('div', { className: 'calculator-card' },
      React.createElement('div', { className: 'calculator-header' },
        React.createElement('h2', null, '💧 Calculadora de Água'),
        React.createElement('p', null, 'Preencha seus dados para descobrir quanto de água você deve beber por dia')
      ),
      React.createElement('form', { onSubmit: handleSubmit, className: 'calculator-form' },
        error && React.createElement('div', { className: 'error-message' }, error),
        React.createElement('div', { className: 'form-group' },
          React.createElement('label', { htmlFor: 'name' }, 'Nome Completo'),
          React.createElement('input', {
            type: 'text',
            id: 'name',
            name: 'name',
            value: formData.name,
            onChange: handleChange,
            placeholder: 'Digite o nome',
            required: true,
            disabled: loading
          })
        ),
        React.createElement('div', { className: 'form-row' },
          React.createElement('div', { className: 'form-group' },
            React.createElement('label', { htmlFor: 'age' }, 'Idade'),
            React.createElement('input', {
              type: 'number',
              id: 'age',
              name: 'age',
              value: formData.age,
              onChange: handleChange,
              placeholder: 'Ex: 25',
              min: '1',
              max: '120',
              required: true,
              disabled: loading
            })
          ),
          React.createElement('div', { className: 'form-group' },
            React.createElement('label', { htmlFor: 'height' }, 'Altura (m)'),
            React.createElement('input', {
              type: 'number',
              id: 'height',
              name: 'height',
              value: formData.height,
              onChange: handleChange,
              placeholder: 'Ex: 1.75',
              step: '0.01',
              min: '0.5',
              max: '3.0',
              required: true,
              disabled: loading
            })
          )
        ),
        React.createElement('div', { className: 'form-group' },
          React.createElement('label', { htmlFor: 'weight' }, 'Peso (kg)'),
          React.createElement('input', {
            type: 'number',
            id: 'weight',
            name: 'weight',
            value: formData.weight,
            onChange: handleChange,
            placeholder: 'Ex: 70',
            step: '0.1',
            min: '10',
            max: '500',
            required: true,
            disabled: loading
          })
        ),
        React.createElement('button', {
          type: 'submit',
          className: 'dashboard-button primary',
          disabled: loading
        }, loading ? 'Calculando...' : 'Calcular Consumo de Água')
      )
    )
  );
};

// Componente de Histórico do Usuário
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
      setError('');
      console.log('Carregando histórico para usuário:', user.user_id);
      const response = await waterService.getUserResults(user.user_id);

      console.log('Resposta da API de histórico:', response);

      if (response.success) {
        setHistory(response.data || []);
        console.log('Histórico carregado:', response.data);
      } else {
        setError(response.error);
        console.error('Erro na API de histórico:', response.error);
      }
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
      setError('Erro ao carregar histórico: ' + error.message);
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
    return React.createElement('div', { className: 'history-container' },
      React.createElement('div', { className: 'loading-message' },
        React.createElement('div', { className: 'loading-spinner' }),
        React.createElement('p', null, 'Carregando histórico...')
      )
    );
  }

  if (error) {
    return React.createElement('div', { className: 'history-container' },
      React.createElement('div', { className: 'error-message' }, error),
      React.createElement('button', {
        className: 'dashboard-button secondary',
        onClick: loadHistory
      }, 'Tentar Novamente')
    );
  }

  if (history.length === 0) {
    return React.createElement('div', { className: 'history-container' },
      React.createElement('div', { className: 'empty-state' },
        React.createElement('div', { className: 'empty-icon' }, '📊'),
        React.createElement('h3', null, 'Nenhum cálculo encontrado'),
        React.createElement('p', null, 'Você ainda não fez nenhum cálculo de consumo de água.'),
        React.createElement('p', null, 'Use a calculadora para começar!')
      )
    );
  }

  return React.createElement('div', { className: 'history-container' },
    React.createElement('div', { className: 'history-header' },
      React.createElement('h2', null, '📊 Meu Histórico'),
      React.createElement('p', null, 'Seus últimos cálculos de consumo de água')
    ),
    React.createElement('div', { className: 'history-list' },
      history.map((item, index) => {
        const imcInfo = item.imc ? getIMCCategory(item.imc) : { category: 'N/A', color: '#666' };

        return React.createElement('div', { key: item.id || index, className: 'history-item' },
          React.createElement('div', { className: 'history-item-header' },
            React.createElement('h3', null, item.name || 'Nome não informado'),
            React.createElement('span', { className: 'history-date' },
              item.created_at ? formatDate(item.created_at) : 'Data não informada'
            )
          ),
          React.createElement('div', { className: 'history-item-content' },
            React.createElement('div', { className: 'history-row' },
              React.createElement('div', { className: 'history-data' },
                React.createElement('span', { className: 'label' }, 'Idade:'),
                React.createElement('span', { className: 'value' }, `${item.age || 'N/A'} anos`)
              ),
              React.createElement('div', { className: 'history-data' },
                React.createElement('span', { className: 'label' }, 'Altura:'),
                React.createElement('span', { className: 'value' }, `${item.height || 'N/A'}m`)
              ),
              React.createElement('div', { className: 'history-data' },
                React.createElement('span', { className: 'label' }, 'Peso:'),
                React.createElement('span', { className: 'value' }, `${item.weight || 'N/A'}kg`)
              )
            ),
            React.createElement('div', { className: 'history-row' },
              React.createElement('div', { className: 'history-data imc' },
                React.createElement('span', { className: 'label' }, 'IMC:'),
                React.createElement('span', {
                  className: 'value imc-value',
                  style: { color: imcInfo.color }
                }, item.imc ? item.imc.toFixed(2) : 'N/A'),
                React.createElement('span', {
                  className: 'imc-category',
                  style: { color: imcInfo.color }
                }, imcInfo.category)
              )
            ),
            React.createElement('div', { className: 'history-water' },
              React.createElement('span', { className: 'water-label' }, 'Consumo Recomendado:'),
              React.createElement('span', { className: 'water-value' },
                item.water_consumption ? `${(item.water_consumption / 1000).toFixed(2)}L/dia` : 'N/A'
              )
            )
          )
        );
      })
    ),
    React.createElement('button', {
      className: 'dashboard-button secondary',
      onClick: loadHistory
    }, '🔄 Atualizar')
  );
};

// Componente do Painel Administrativo
const AdminPanel = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pollingActive, setPollingActive] = useState(false);
  const [stats, setStats] = useState({
    totalCalculations: 0,
    avgIMC: 0,
    avgWaterConsumption: 0,
    recentCalculations: 0
  });

  console.log('AdminPanel renderizado - Polling ativo:', pollingActive);

  useEffect(() => {
    // Carregar dados iniciais
    loadResults();

    // Configurar polling para atualizações em tempo real
    setupPolling();

    // Cleanup ao desmontar componente
    return () => {
      if (window.adminPollingInterval) {
        clearInterval(window.adminPollingInterval);
      }
    };
  }, []);

  const setupPolling = () => {
    console.log('AdminPanel: 🔄 Iniciando sistema de polling...');

    // Limpar polling anterior se existir
    if (window.adminPollingInterval) {
      clearInterval(window.adminPollingInterval);
    }

    setPollingActive(true);
    setError('');

    // Polling a cada 3 segundos
    const interval = setInterval(async () => {
      try {
        console.log('AdminPanel: 📡 Fazendo polling...');
        const response = await adminService.getAllResults();

        if (response.success) {
          const newResults = response.data || [];

          // Ordenar por mais recente primeiro
          const sortedResults = newResults.sort((a, b) =>
            new Date(b.created_at || 0) - new Date(a.created_at || 0)
          );

          // Verificar se há novos resultados
          setResults(prevResults => {
            if (sortedResults.length > prevResults.length) {
              console.log('AdminPanel: 🆕 Novos resultados encontrados!',
                `${sortedResults.length - prevResults.length} novos`);

              // Marcar os novos como recentes
              const newItems = sortedResults.slice(0, sortedResults.length - prevResults.length);
              newItems.forEach(item => {
                item._isNew = true;
                // Remover flag após 5 minutos
                setTimeout(() => {
                  item._isNew = false;
                }, 5 * 60 * 1000);
              });
            }

            calculateStats(sortedResults);
            return sortedResults;
          });

        } else {
          console.error('AdminPanel: ❌ Erro no polling:', response.error);
        }

      } catch (error) {
        console.error('AdminPanel: ❌ Erro no polling:', error);
        // Não parar o polling por causa de um erro
      }
    }, 3000); // Poll a cada 3 segundos

    window.adminPollingInterval = interval;
    console.log('AdminPanel: ✅ Polling configurado (3s)');
  };

  const stopPolling = () => {
    console.log('AdminPanel: ⏹️ Parando polling...');
    if (window.adminPollingInterval) {
      clearInterval(window.adminPollingInterval);
      window.adminPollingInterval = null;
    }
    setPollingActive(false);
  };

  const testPolling = async () => {
    try {
      console.log('AdminPanel: 🧪 Testando polling...');
      setError('Testando conexão...');

      const response = await adminService.getAllResults();

      if (response.success) {
        console.log('AdminPanel: ✅ Teste de polling passou!', response.data?.length, 'resultados');
        setError('');
        return true;
      } else {
        console.error('AdminPanel: ❌ Teste de polling falhou:', response.error);
        setError(`Erro no teste: ${response.error}`);
        return false;
      }

    } catch (error) {
      console.error('AdminPanel: ❌ Erro no teste de polling:', error);
      setError(`Erro no teste: ${error.message}`);
      return false;
    }
  };





  const loadResults = async () => {
    try {
      console.log('AdminPanel: Carregando resultados...');
      setLoading(true);
      setError('');
      const response = await adminService.getAllResults();

      console.log('AdminPanel: Resposta getAllResults:', response);

      if (response.success) {
        // Ordenar por mais recente primeiro
        const sortedResults = (response.data || []).sort((a, b) =>
          new Date(b.created_at || 0) - new Date(a.created_at || 0)
        );
        console.log('AdminPanel: Resultados carregados e ordenados:', sortedResults);
        setResults(sortedResults);
        calculateStats(sortedResults);
      } else {
        console.error('AdminPanel: Erro ao carregar resultados:', response.error);
        setError(response.error);
      }
    } catch (error) {
      console.error('AdminPanel: Exceção ao carregar resultados:', error);
      setError('Erro ao carregar resultados: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (resultsData) => {
    const totalCalculations = resultsData ? resultsData.length : 0;

    let avgIMC = 0;
    let avgWaterConsumption = 0;

    if (totalCalculations > 0 && resultsData) {
      const validResults = resultsData.filter(result => result && result.imc && result.water_consumption);

      if (validResults.length > 0) {
        const totalIMC = validResults.reduce((sum, result) => sum + result.imc, 0);
        const totalWater = validResults.reduce((sum, result) => sum + result.water_consumption, 0);

        avgIMC = totalIMC / validResults.length;
        avgWaterConsumption = totalWater / validResults.length;
      }
    }

    console.log('Estatísticas calculadas:', { totalCalculations, avgIMC, avgWaterConsumption });

    setStats({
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

  const renderStats = () => React.createElement('div', { className: 'admin-stats' },
    React.createElement('div', { className: 'stat-card' },
      React.createElement('div', { className: 'stat-icon' }, '📊'),
      React.createElement('div', { className: 'stat-content' },
        React.createElement('div', { className: 'stat-number' }, stats.totalCalculations),
        React.createElement('div', { className: 'stat-label' }, 'Total Cálculos')
      )
    ),
    React.createElement('div', { className: 'stat-card' },
      React.createElement('div', { className: 'stat-icon' }, '💧'),
      React.createElement('div', { className: 'stat-content' },
        React.createElement('div', { className: 'stat-number' }, `${(stats.avgWaterConsumption / 1000).toFixed(1)}L`),
        React.createElement('div', { className: 'stat-label' }, 'Água Média')
      )
    ),
    React.createElement('div', { className: 'stat-card connection-status' },
      React.createElement('div', { className: 'stat-icon' }, pollingActive ? '🟢' : '🔴'),
      React.createElement('div', { className: 'stat-content' },
        React.createElement('div', { className: 'stat-number' }, pollingActive ? 'ON' : 'OFF'),
        React.createElement('div', { className: 'stat-label' }, 'Tempo Real')
      )
    )
  );



  const renderResults = () => React.createElement('div', { className: 'admin-section' },
    React.createElement('div', { className: 'section-header' },
      React.createElement('h3', null, '📊 Cálculos Realizados'),
      React.createElement('div', { className: 'header-actions' },
        React.createElement('span', { className: 'connection-indicator' },
          pollingActive ? '🟢 Conectado' : '🔴 Desconectado'
        ),
        React.createElement('button', {
          className: 'dashboard-button secondary small',
          onClick: loadResults,
          disabled: loading
        }, '🔄 Atualizar'),
        React.createElement('button', {
          className: `dashboard-button ${pollingActive ? 'danger' : 'primary'} small`,
          onClick: pollingActive ? stopPolling : setupPolling,
          style: { marginLeft: '0.5rem' }
        }, pollingActive ? '⏹️ Parar' : '▶️ Iniciar')
      )
    ),
    results.length === 0 ? React.createElement('div', { className: 'empty-state' },
      React.createElement('p', null, 'Nenhum cálculo encontrado')
    ) : React.createElement('div', { className: 'calculations-grid' },
      results.map((result, index) => {
        const imcInfo = result.imc ? getIMCCategory(result.imc) : { category: 'N/A', color: '#666' };
        const isNew = result._isNew; // Flag definida pelo polling

        return React.createElement('div', {
          key: result.id || index,
          className: `calculation-card ${isNew ? 'recent' : ''}`
        },
          React.createElement('div', { className: 'card-header' },
            React.createElement('div', { className: 'card-title' },
              React.createElement('span', { className: 'name' }, result.name || 'Sem nome'),
              isNew && React.createElement('span', { className: 'new-badge' }, 'NOVO')
            )
          ),
          React.createElement('div', { className: 'card-content' },
            React.createElement('div', { className: 'card-row' },
              React.createElement('span', { className: 'data-item' }, `${result.age || '?'}a`),
              React.createElement('span', { className: 'data-item' }, `${result.height || '?'}m`),
              React.createElement('span', { className: 'data-item' }, `${result.weight || '?'}kg`)
            ),
            React.createElement('div', { className: 'card-main' },
              React.createElement('div', { className: 'imc-display' },
                React.createElement('span', { className: 'imc-label' }, 'IMC'),
                React.createElement('span', {
                  className: 'imc-value',
                  style: { color: imcInfo.color }
                }, result.imc ? result.imc.toFixed(1) : '?')
              ),
              React.createElement('div', { className: 'water-display' },
                React.createElement('span', { className: 'water-value' },
                  result.water_consumption ? `${(result.water_consumption / 1000).toFixed(1)}L` : '?L'
                ),
                React.createElement('span', { className: 'water-label' }, '/dia')
              )
            )
          ),
          React.createElement('div', { className: 'card-footer' },
            React.createElement('span', { className: 'user-info' },
              `${result.username || 'Usuário'}`
            ),
            React.createElement('span', {
              className: 'imc-category',
              style: { color: imcInfo.color }
            }, imcInfo.category)
          )
        );
      })
    )
  );

  return React.createElement('div', { className: 'admin-container' },
    React.createElement('div', { className: 'admin-header' },
      React.createElement('h2', null, '⚙️ Painel Administrativo'),
      React.createElement('p', null, 'Monitoramento em tempo real dos cálculos')
    ),
    renderStats(),
    React.createElement('div', { className: 'admin-content' },
      loading && React.createElement('div', { className: 'loading-message' },
        React.createElement('div', { className: 'loading-spinner' }),
        React.createElement('p', null, 'Carregando dados...')
      ),
      error && React.createElement('div', { className: 'error-message' }, error),
      !loading && !error && renderResults()
    )
  );
};

// Componente principal da aplicação
const App = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Carregar dados do usuário do localStorage ao inicializar
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Erro ao carregar dados do usuário:', error);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const isAuthenticated = () => user !== null;
  const isAdmin = () => user && user.is_admin === true;

  const authContextValue = {
    user,
    login,
    logout,
    isAuthenticated,
    isAdmin,
    loading
  };

  if (loading) {
    return React.createElement('div', {
      style: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
      }
    },
      React.createElement('div', { style: { textAlign: 'center' } },
        React.createElement('div', {
          style: {
            width: '40px',
            height: '40px',
            border: '3px solid rgba(255,255,255,0.3)',
            borderTop: '3px solid white',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }
        }),
        React.createElement('h1', { style: { fontSize: '1.5rem', marginBottom: '0.5rem' } }, '💧 Sem Água, Seu Corpo Para'),
        React.createElement('p', null, 'Carregando aplicação...')
      )
    );
  }

  return React.createElement(AuthContext.Provider, { value: authContextValue },
    isAuthenticated()
      ? React.createElement(UserDashboard)
      : React.createElement(AuthPage)
  );
};

// Renderizar a aplicação
const container = document.getElementById('app');
const root = ReactDOM.createRoot(container);
root.render(React.createElement(React.StrictMode, null, React.createElement(App)));
