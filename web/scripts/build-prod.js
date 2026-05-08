#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Configurações
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080';
const FRONTEND_URL = process.env.FRONTEND_URL || API_BASE_URL;

console.log('🚀 Iniciando build para produção...');
console.log('📡 API_BASE_URL:', API_BASE_URL);
console.log('🌐 FRONTEND_URL:', FRONTEND_URL);

// Criar diretório dist se não existir
const distDir = path.join(__dirname, '..', 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Ler arquivo app.js
const appJsPath = path.join(__dirname, '..', 'src', 'app.js');
let appJsContent = fs.readFileSync(appJsPath, 'utf8');

// Substituir URL da API para usar variável de ambiente
// Manter o prefixo /api nas requisições
let finalApiUrl = API_BASE_URL;

// Se a URL não termina com /api, adicionar
if (!finalApiUrl.endsWith('/api')) {
  finalApiUrl = finalApiUrl + '/api';
}

appJsContent = appJsContent.replace(
  /const API_BASE_URL = '[^']*';/,
  `const API_BASE_URL = '${finalApiUrl}';`
);

// Salvar app.js modificado no dist
const distAppJsPath = path.join(distDir, 'src', 'app.js');
const distSrcDir = path.join(distDir, 'src');
if (!fs.existsSync(distSrcDir)) {
  fs.mkdirSync(distSrcDir, { recursive: true });
}
fs.writeFileSync(distAppJsPath, appJsContent);

// Ler arquivo index.html
const indexHtmlPath = path.join(__dirname, '..', 'index.html');
let indexHtmlContent = fs.readFileSync(indexHtmlPath, 'utf8');

// Adicionar headers para ngrok se necessário
if (API_BASE_URL.includes('ngrok')) {
  indexHtmlContent = indexHtmlContent.replace(
    '<head>',
    `<head>
  <!-- Headers para ngrok -->
  <meta name="ngrok-skip-browser-warning" content="true">`
  );
}

// Salvar index.html modificado no dist
const distIndexPath = path.join(distDir, 'index.html');
fs.writeFileSync(distIndexPath, indexHtmlContent);

// Copiar outros arquivos necessários
const filesToCopy = [
  'teste.html',
  'COMO_USAR.md',
  'README.md'
];

filesToCopy.forEach(file => {
  const srcPath = path.join(__dirname, '..', file);
  const destPath = path.join(distDir, file);
  
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
    console.log(`✅ Copiado: ${file}`);
  }
});

// Criar arquivo de configuração de produção
const prodConfigPath = path.join(distDir, 'config.js');
const prodConfig = `
// Configuração de Produção
window.APP_CONFIG = {
  API_BASE_URL: '${API_BASE_URL}',
  FRONTEND_URL: '${FRONTEND_URL}',
  ENVIRONMENT: 'production',
  VERSION: '1.0.0',
  BUILD_DATE: '${new Date().toISOString()}'
};

console.log('🚀 Aplicação rodando em produção');
console.log('📡 API URL:', window.APP_CONFIG.API_BASE_URL);
console.log('🌐 Frontend URL:', window.APP_CONFIG.FRONTEND_URL);
`;
fs.writeFileSync(prodConfigPath, prodConfig);

// Atualizar index.html para incluir configuração de produção
let finalIndexContent = fs.readFileSync(distIndexPath, 'utf8');
finalIndexContent = finalIndexContent.replace(
  '<!-- App Script -->',
  `<!-- Configuração de Produção -->
  <script src="config.js"></script>

  <!-- App Script -->`
);
fs.writeFileSync(distIndexPath, finalIndexContent);

// Criar arquivo README para o backend
const backendReadmePath = path.join(distDir, 'BACKEND_SETUP.md');
const backendReadme = `# 🚀 Setup do Frontend para Backend Go

## 📁 Arquivos Gerados

Os arquivos neste diretório devem ser servidos pelo seu backend Go como arquivos estáticos.

## 🔧 Configuração no Backend Go

### 1. Servir Arquivos Estáticos

Adicione no seu main.go ou onde configura as rotas:

\`\`\`go
// Servir arquivos estáticos do frontend
r.Static("/", "./web/dist")

// Ou se preferir um prefixo:
r.Static("/app", "./web/dist")
\`\`\`

### 2. Configurar CORS

\`\`\`go
import "github.com/gin-contrib/cors"

func main() {
    r := gin.Default()

    // Configurar CORS
    config := cors.DefaultConfig()
    config.AllowOrigins = []string{"*"} // Em produção, especifique o domínio
    config.AllowMethods = []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"}
    config.AllowHeaders = []string{"Origin", "Content-Type", "Accept", "Authorization"}
    r.Use(cors.New(config))

    // Suas rotas da API (com prefixo /api)
    apiGroup := r.Group("/api")
    {
        apiGroup.POST("/user", api.AddUser)
        apiGroup.POST("/auth", api.AuthenticateUser)
        apiGroup.POST("/water-calculation", api.WaterCalculation)
    }

    // Servir frontend
    r.Static("/", "./web/dist")

    r.Run(":8080")
}
\`\`\`

### 3. Variáveis de Ambiente

Configure as variáveis antes de fazer o build:

\`\`\`bash
# Para desenvolvimento local
export API_BASE_URL="http://localhost:8080"

# Para produção com ngrok
export API_BASE_URL="https://rich-goldfish-curiously.ngrok-free.app"

# Para produção com domínio próprio
export API_BASE_URL="https://meudominio.com"

# Fazer o build
npm run build
\`\`\`

## 🌐 URLs de Acesso

Depois de configurar o backend:

- **Frontend**: http://localhost:8080/
- **API**: http://localhost:8080/api/user, /api/auth, /api/water-calculation
- **Teste**: http://localhost:8080/teste.html

## 📋 Estrutura de Arquivos

\`\`\`
dist/
├── index.html          # Página principal da aplicação
├── teste.html          # Página de testes
├── config.js           # Configurações de produção
├── src/
│   └── app.js          # Código React com URL da API configurada
├── COMO_USAR.md        # Manual do usuário
├── README.md           # Documentação técnica
└── BACKEND_SETUP.md    # Este arquivo
\`\`\`

## 🔄 Para Atualizar

Sempre que modificar o frontend:

1. Configure as variáveis de ambiente
2. Execute: \`npm run build\`
3. Reinicie o backend Go

## 🐛 Troubleshooting

- **CORS Error**: Verifique se o CORS está configurado no backend
- **404 nas APIs**: Verifique se as rotas estão registradas
- **Frontend não carrega**: Verifique se o caminho dos arquivos estáticos está correto
`;

fs.writeFileSync(backendReadmePath, backendReadme);

console.log('✅ Build de produção concluído!');
console.log('📁 Arquivos gerados em: ./dist/');
console.log('🔧 Configuração da API:', API_BASE_URL);
console.log('');
console.log('📋 Próximos passos:');
console.log('1. Configure o backend Go para servir os arquivos em ./dist/');
console.log('2. Adicione CORS no backend');
console.log('3. Acesse a aplicação através do backend Go');
console.log('');
console.log('📖 Veja BACKEND_SETUP.md para instruções detalhadas');
