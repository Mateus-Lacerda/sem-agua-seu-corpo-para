# 💧 Sem Água, Seu Corpo Para - Frontend

Frontend moderno e responsivo para a aplicação de cálculo de consumo de água baseado no IMC.

## 🚀 Funcionalidades

### Para Usuários Comuns:
- ✅ **Login/Registro**: Sistema de autenticação simples com usuário e senha
- ✅ **Calculadora de Água**: Interface para inserir dados pessoais e calcular consumo ideal
- ✅ **Histórico Pessoal**: Visualização dos cálculos anteriores do usuário
- ✅ **Design Responsivo**: Otimizado para celular, tablet e desktop

### Para Administradores:
- ✅ **Painel Admin**: Aba adicional para usuários administradores
- ✅ **Gestão de Usuários**: Visualizar todos os usuários cadastrados
- ✅ **Relatórios**: Ver todos os cálculos realizados por todos os usuários
- ✅ **Estatísticas**: Dashboard com métricas gerais da aplicação

## 📱 Design Mobile-First

A aplicação foi desenvolvida com foco em dispositivos móveis:
- Interface otimizada para telas pequenas
- Navegação por abas intuitiva
- Formulários adaptados para touch
- Carregamento rápido e responsivo

## 🔐 Sistema de Autenticação

### Usuário Admin Predefinido:
- **Usuário**: `admin`
- **Senha**: (definida no backend)
- **Funcionalidades extras**: Acesso ao painel administrativo

### Usuários Comuns:
- Podem se registrar livremente
- Acesso apenas aos próprios dados
- Interface simplificada

## 🛠 Tecnologias Utilizadas

- **React 18**: Framework principal
- **React Router 6**: Roteamento e navegação
- **Axios**: Comunicação com API
- **CSS3**: Estilização moderna e responsiva
- **Context API**: Gerenciamento de estado de autenticação

## 📋 APIs Necessárias no Backend

### APIs Já Implementadas:
```
POST /user          - Criar usuário
POST /auth          - Autenticar usuário
POST /water-calculation - Calcular consumo de água
```

### APIs que Precisam ser Implementadas:

```javascript
// Modificar resposta do /auth para incluir:
{
  "message": "Authenticated",
  "user_id": 123,
  "username": "usuario",
  "is_admin": false  // true se for admin
}

// Novas rotas necessárias:
GET /user/{user_id}/results     - Histórico do usuário
GET /admin/users               - Lista todos usuários (admin only)
GET /admin/results             - Lista todos resultados (admin only)
```

## 🚀 Como Executar

### Desenvolvimento (usando CDN):
1. Abra o arquivo `web/index.html` diretamente no navegador
2. Ou use um servidor local simples:
   ```bash
   cd web
   python -m http.server 3000
   # ou
   npx serve . -l 3000
   ```

### Produção (com build):
1. Instale as dependências:
   ```bash
   cd web
   npm install
   ```

2. Execute em desenvolvimento:
   ```bash
   npm run dev
   ```

3. Build para produção:
   ```bash
   npm run build
   ```

## 📁 Estrutura do Projeto

```
web/
├── index.html              # Página principal
├── package.json           # Dependências e scripts
├── src/
│   ├── App.tsx            # Componente principal com roteamento
│   ├── index.jsx          # Ponto de entrada da aplicação
│   ├── context/
│   │   └── AuthContext.js # Contexto de autenticação
│   ├── services/
│   │   └── api.js         # Serviços de comunicação com API
│   └── components/
│       ├── AuthPage.js    # Página de login/registro
│       ├── Login.js       # Componente de login
│       ├── Register.js    # Componente de registro
│       ├── UserDashboard.js # Dashboard principal
│       ├── WaterCalculator.js # Calculadora de água
│       ├── UserHistory.js # Histórico do usuário
│       ├── AdminPanel.js  # Painel administrativo
│       ├── Auth.css       # Estilos de autenticação
│       └── Dashboard.css  # Estilos do dashboard
```

## 🎨 Características do Design

- **Gradientes modernos**: Uso de gradientes azul/roxo
- **Cards com sombras**: Interface clean e moderna
- **Ícones emoji**: Interface amigável e intuitiva
- **Animações suaves**: Transições e hover effects
- **Feedback visual**: Estados de loading, erro e sucesso
- **Tipografia responsiva**: Tamanhos adaptativos

## 🔧 Configuração da API

O frontend está configurado para se comunicar com o backend em `http://localhost:8080`. Para alterar:

1. Edite o arquivo `src/services/api.js`
2. Modifique a constante `API_BASE_URL`

## 📱 Compatibilidade

- ✅ Chrome/Safari/Firefox (mobile e desktop)
- ✅ iOS Safari
- ✅ Android Chrome
- ✅ Tablets e iPads
- ✅ Telas de 320px até 1920px+

## 🚀 Próximos Passos

Para completar a aplicação, implemente no backend:
1. Modificar resposta do `/auth` para incluir `is_admin`
2. Criar rotas de histórico e admin
3. Adicionar timestamps nos models
4. Configurar CORS para o frontend
