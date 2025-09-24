#!/bin/bash

# Script de deploy para Vercel
echo "🚀 Iniciando deploy a Vercel..."

# Verificar que Vercel CLI esté instalado
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI no está instalado. Instalando..."
    npm install -g vercel
fi

# Deploy del backend
echo "📦 Deploying backend..."
cd server
vercel --prod

# Deploy del frontend
echo "🎨 Deploying frontend..."
cd ../client
vercel --prod

echo "✅ Deploy completado!"
echo "📝 No olvides configurar las variables de entorno en Vercel Dashboard"