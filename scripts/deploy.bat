@echo off
echo 🚀 Iniciando deploy a Vercel...

REM Verificar que Vercel CLI esté instalado
where vercel >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Vercel CLI no está instalado. Instalando...
    npm install -g vercel
)

REM Deploy del backend
echo 📦 Deploying backend...
cd server
vercel --prod

REM Deploy del frontend
echo 🎨 Deploying frontend...
cd ../client
vercel --prod

echo ✅ Deploy completado!
echo 📝 No olvides configurar las variables de entorno en Vercel Dashboard
pause