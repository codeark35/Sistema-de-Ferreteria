# 📋 Documentación del .gitignore

Este archivo `.gitignore` está diseñado para proteger información sensible y mantener el repositorio limpio.

## 🔒 Protección de Datos Sensibles

### Variables de Entorno
- `.env*` - Todas las variantes de archivos de entorno
- Configuraciones con credenciales

### Certificados y Llaves
- `*.pem`, `*.key`, `*.cert` - Certificados SSL/TLS
- Llaves SSH y de firma

### Bases de Datos
- `*.db`, `*.sqlite` - Bases de datos locales
- Backups y dumps de datos

## 📦 Archivos del Sistema

### Node.js
- `node_modules/` - Dependencias (se instalan con npm/yarn)
- `*.log` - Logs de ejecución
- `.npm`, `.pnpm-store/` - Cachés de gestores de paquetes

### Build y Distribución
- `dist/`, `build/`, `out/` - Archivos compilados
- `.next/`, `.nuxt/` - Builds de frameworks
- `*.tsbuildinfo` - Cache de TypeScript

## 💻 IDEs y Editores

### Visual Studio Code
- `.vscode/` - Configuraciones del editor (excepto archivos ejemplo)
- `.history/` - Historial de cambios

### Otros IDEs
- `.idea/` - JetBrains IDEs
- `*.sublime-*` - Sublime Text

## 🖥️ Sistemas Operativos

### Windows
- `Thumbs.db` - Cache de miniaturas
- `$RECYCLE.BIN/` - Papelera de reciclaje

### macOS
- `.DS_Store` - Metadata del Finder
- `.Trashes` - Papelera

### Linux
- `.directory` - Metadatos de directorios
- `.Trash-*` - Papelera

## ☁️ Deployment

### Vercel
- `.vercel` - Configuración local de Vercel
- No incluye `vercel.json` (este sí se commitea)

### Docker
- `Dockerfile.local` - Dockerfiles personalizados
- `docker-compose.override.yml` - Overrides locales

## 🏪 Específico del Proyecto

### Uploads
- `uploads/`, `storage/` - Archivos subidos por usuarios
- `attachments/` - Adjuntos

### Reportes
- `reports/`, `exports/` - Reportes generados
- `*.pdf`, `*.xlsx`, `*.csv` - Archivos de exportación

### Desarrollo
- `.env.developer` - Configuraciones personales
- `developer-notes.md` - Notas privadas del desarrollador

## ✅ Archivos QUE SÍ se Commitean

### Configuración
- `vercel.json` - Configuración de deployment
- `package.json`, `package-lock.json` - Dependencias
- `tsconfig.json` - Configuración TypeScript

### Ejemplos
- `.env.example` - Templates de variables de entorno
- `config/*.example.js` - Configuraciones de ejemplo

### Documentación
- `README.md`, `DEPLOY.md` - Documentación
- `SECURITY.md` - Guías de seguridad

## 🚨 Si Necesitas Agregar Excepciones

Si necesitas commitear un archivo que está en `.gitignore`:

```bash
# Agregar excepción específica
git add -f archivo-especifico.ext

# O modificar .gitignore agregando:
!ruta/al/archivo-especifico.ext
```

## 🔍 Verificar Antes de Commit

Ejecuta siempre antes de hacer commit:
```bash
# Windows
scripts\security-check.bat

# Linux/Mac
./scripts/security-check.sh
```

---

**Recuerda:** Este `.gitignore` está diseñado para máxima seguridad. Si necesitas modificarlo, hazlo con cuidado y consulta con el equipo.