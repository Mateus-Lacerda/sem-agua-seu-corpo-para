#!/bin/bash

# Script para build de produção do frontend
# Uso: ./build-prod.sh [API_BASE_URL]

echo "🚀 Build de Produção - Frontend"
echo "================================"

# Verificar se foi passada uma URL como parâmetro
if [ ! -z "$1" ]; then
    export API_BASE_URL="$1"
    echo "📡 API_BASE_URL definida via parâmetro: $API_BASE_URL"
elif [ ! -z "$API_BASE_URL" ]; then
    echo "📡 API_BASE_URL definida via variável de ambiente: $API_BASE_URL"
else
    export API_BASE_URL="http://localhost:8080"
    echo "📡 API_BASE_URL padrão: $API_BASE_URL"
fi

# Executar o build
echo ""
echo "🔨 Executando build..."
npm run build

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Build concluído com sucesso!"
    echo ""
    echo "📁 Arquivos gerados em: ./dist/"
    echo "🔧 API configurada para: $API_BASE_URL"
    echo ""
    echo "📋 Próximos passos:"
    echo "1. Configure seu backend Go para servir os arquivos em ./web/dist/"
    echo "2. Adicione CORS no backend"
    echo "3. Acesse a aplicação através do backend Go"
    echo ""
    echo "📖 Veja ./dist/BACKEND_SETUP.md para instruções detalhadas"
else
    echo ""
    echo "❌ Erro no build!"
    exit 1
fi
