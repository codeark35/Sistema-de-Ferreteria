@echo off
echo 🔍 Verificando seguridad del repositorio...

set "HAS_ERRORS=false"

echo.
echo 📁 Verificando archivos sensibles...

REM Verificar archivos sensibles comunes
for %%f in (.env .env.local .env.production config\database.js *.pem *.key) do (
    if exist "%%f" (
        echo ❌ PELIGRO: Archivo sensible encontrado: %%f
        set "HAS_ERRORS=true"
    )
)

echo.
echo 📝 Verificando archivos .example...

if exist "server\.env.production.example" (
    echo ✅ server\.env.production.example encontrado
) else (
    echo ⚠️  ADVERTENCIA: server\.env.production.example faltante
)

if exist "client\.env.example" (
    echo ✅ client\.env.example encontrado  
) else (
    echo ⚠️  ADVERTENCIA: client\.env.example faltante
)

echo.
echo 🛡️ Verificando .gitignore...

if exist ".gitignore" (
    echo ✅ .gitignore encontrado
) else (
    echo ❌ PELIGRO: .gitignore no existe
    set "HAS_ERRORS=true"
)

echo.
if "%HAS_ERRORS%"=="true" (
    echo 🚨 ERRORES DE SEGURIDAD ENCONTRADOS
    echo ❌ NO hagas commit hasta resolver estos problemas
    echo.
    echo Para resolver:
    echo 1. Elimina o mueve archivos sensibles
    echo 2. Usa variables de entorno
    echo 3. Actualiza .gitignore  
    echo 4. Verifica archivos .example
    pause
    exit /b 1
) else (
    echo ✅ Verificación de seguridad completada exitosamente
    echo 🔒 Es seguro hacer commit
    pause
    exit /b 0
)