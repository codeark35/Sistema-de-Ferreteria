#!/bin/bash

# 🔒 Script de Verificación de Seguridad
# Ejecuta este script antes de hacer commit

echo "🔍 Verificando seguridad del repositorio..."

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Flag para tracking de errores
HAS_ERRORS=false

echo ""
echo "📁 Verificando archivos sensibles..."

# Lista de archivos/patrones peligrosos
SENSITIVE_FILES=(
    ".env"
    ".env.local"
    ".env.development"
    ".env.production"
    "config/database.js"
    "*.pem"
    "*.key"
    "*.cert"
    "*.p12"
    "*.pfx"
    "id_rsa"
    "id_dsa"
    "*.sql"
    "*.dump"
    "backup.*"
    "dump.*"
)

# Verificar archivos sensibles en git
for pattern in "${SENSITIVE_FILES[@]}"; do
    if git ls-files | grep -q "$pattern"; then
        echo -e "${RED}❌ PELIGRO: Archivo sensible encontrado: $pattern${NC}"
        HAS_ERRORS=true
    fi
done

echo ""
echo "🔑 Verificando contenido sensible en archivos..."

# Patrones de contenido sensible
SENSITIVE_PATTERNS=(
    "password.*=.*['\"][^'\"]{6,}['\"]"
    "secret.*=.*['\"][^'\"]{10,}['\"]"
    "api_key.*=.*['\"][^'\"]{10,}['\"]"
    "token.*=.*['\"][^'\"]{10,}['\"]"
    "postgresql://.*:.*@"
    "mysql://.*:.*@"
    "mongodb://.*:.*@"
)

# Buscar patrones sensibles en archivos que van a ser commiteados
for pattern in "${SENSITIVE_PATTERNS[@]}"; do
    if git diff --cached | grep -qi "$pattern"; then
        echo -e "${RED}❌ PELIGRO: Patrón sensible encontrado en los cambios${NC}"
        HAS_ERRORS=true
    fi
done

echo ""
echo "📝 Verificando archivos .example..."

# Verificar que existen archivos de ejemplo
EXAMPLE_FILES=(
    "server/.env.production.example"
    "client/.env.example"
)

for file in "${EXAMPLE_FILES[@]}"; do
    if [[ ! -f "$file" ]]; then
        echo -e "${YELLOW}⚠️  ADVERTENCIA: Archivo de ejemplo faltante: $file${NC}"
    else
        echo -e "${GREEN}✅ Archivo de ejemplo encontrado: $file${NC}"
    fi
done

echo ""
echo "🛡️ Verificando .gitignore..."

# Verificar que .gitignore incluye patrones importantes
REQUIRED_GITIGNORE_PATTERNS=(
    ".env"
    "node_modules"
    "*.log"
    "dist/"
    ".cache"
)

if [[ ! -f ".gitignore" ]]; then
    echo -e "${RED}❌ PELIGRO: .gitignore no existe${NC}"
    HAS_ERRORS=true
else
    for pattern in "${REQUIRED_GITIGNORE_PATTERNS[@]}"; do
        if ! grep -q "$pattern" .gitignore; then
            echo -e "${YELLOW}⚠️  ADVERTENCIA: Patrón faltante en .gitignore: $pattern${NC}"
        fi
    done
fi

echo ""
echo "🔍 Verificando variables hardcodeadas..."

# Buscar posibles variables hardcodeadas
if git diff --cached | grep -qi "localhost:"; then
    echo -e "${YELLOW}⚠️  ADVERTENCIA: localhost encontrado - verifica que no sea para producción${NC}"
fi

if git diff --cached | grep -qi "127.0.0.1:"; then
    echo -e "${YELLOW}⚠️  ADVERTENCIA: 127.0.0.1 encontrado - verifica que no sea para producción${NC}"
fi

echo ""
if $HAS_ERRORS; then
    echo -e "${RED}🚨 ERRORES DE SEGURIDAD ENCONTRADOS${NC}"
    echo -e "${RED}❌ NO hagas commit hasta resolver estos problemas${NC}"
    echo ""
    echo "Para resolver:"
    echo "1. Elimina o mueve archivos sensibles"
    echo "2. Usa variables de entorno"
    echo "3. Actualiza .gitignore"
    echo "4. Verifica archivos .example"
    exit 1
else
    echo -e "${GREEN}✅ Verificación de seguridad completada exitosamente${NC}"
    echo -e "${GREEN}🔒 Es seguro hacer commit${NC}"
    exit 0
fi