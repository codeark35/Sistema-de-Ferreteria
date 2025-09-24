# 🔒 GUÍA DE SEGURIDAD - Sistema Ferretería

## ⚠️ INFORMACIÓN SENSIBLE - NO COMMITEAR

### 🚨 ARCHIVOS QUE NUNCA DEBEN IR A GIT:

- `.env` (cualquier variante)
- `config/database.js` con credenciales reales
- Certificados privados (`.pem`, `.key`)
- Backups de base de datos
- Logs con información sensible
- Archivos de configuración con passwords

### ✅ BUENAS PRÁCTICAS:

#### **Variables de Entorno:**
- ✅ Usa archivos `.env.example` para documentar
- ✅ Diferentes `.env` para cada entorno (dev, test, prod)
- ✅ Nunca hardcodees secretos en el código
- ✅ Usa gestores de secretos en producción

#### **Passwords y Tokens:**
- ✅ JWT secrets de al menos 32 caracteres
- ✅ Passwords de base de datos fuertes
- ✅ Rota tokens periódicamente
- ✅ Usa HTTPS siempre en producción

#### **Base de Datos:**
- ✅ Conexiones SSL/TLS en producción
- ✅ Usuarios con permisos mínimos necesarios
- ✅ Backups encriptados
- ✅ No uses `sa` o `root` en producción

### 🛡️ CONFIGURACIÓN RECOMENDADA:

#### **Desarrollo Local:**
```bash
# Copia los archivos example
cp server/.env.production.example server/.env
cp client/.env.example client/.env.local

# Edita con tus valores reales
nano server/.env
nano client/.env.local
```

#### **Producción (Vercel):**
1. Nunca uses archivos `.env` en producción
2. Configura variables en el dashboard de la plataforma
3. Marca como "sensitive" los secretos
4. Usa diferentes valores para cada entorno

### 🔍 VERIFICAR ANTES DE COMMIT:

```bash
# Verifica que no hay archivos sensibles
git status

# Revisa el contenido de los archivos que vas a commitear
git diff --cached

# Verifica el .gitignore
cat .gitignore
```

### 🚨 SI COMMITEASTE ALGO SENSIBLE:

```bash
# NUNCA hagas esto en repos públicos - reescribe la historia
git filter-branch --force --index-filter \
'git rm --cached --ignore-unmatch archivo-sensible' \
--prune-empty --tag-name-filter cat -- --all

# Mejor opción: cambiar inmediatamente las credenciales
# y crear un nuevo commit que las elimine
```

### 📱 CONTACTO EN EMERGENCIAS:

Si accidentalmente expones información sensible:
1. Cambia inmediatamente todas las credenciales expuestas
2. Revoca tokens y API keys
3. Notifica al equipo de seguridad
4. Documenta el incidente

---

**Recuerda:** La seguridad es responsabilidad de todos. Cuando tengas dudas, pregunta antes de commitear.