# 🚀 Deploy a Vercel - Sistema Ferretería

Esta guía te ayudará a deployar tanto el frontend como el backend en Vercel.

## 📋 Pre-requisitos

1. **Cuenta de Vercel**: [Registrarse en vercel.com](https://vercel.com)
2. **Base de datos PostgreSQL**: Recomendamos [Neon](https://neon.tech), [Supabase](https://supabase.com) o [Railway](https://railway.app)
3. **Vercel CLI**: `npm install -g vercel`

## 🔧 Configuración Inicial

### 1. Configurar Base de Datos

1. Crea una base de datos PostgreSQL en tu proveedor preferido
2. Copia la connection string (debe incluir `?sslmode=require`)
3. Guarda esta URL para el paso de variables de entorno

### 2. Configurar Variables de Entorno

#### Backend (servidor):
- `DATABASE_URL`: Connection string de PostgreSQL
- `JWT_SECRET`: Clave secreta para JWT (genera una fuerte)
- `NODE_ENV`: `production`

#### Frontend (cliente):
- `VITE_API_BASE_URL`: URL de tu API deployada en Vercel
- `VITE_APP_ENV`: `production`

## 🚀 Deploy Manual

### Opción 1: Deploy Individual

```bash
# Deploy Backend
cd server
vercel --prod

# Deploy Frontend (después de obtener URL del backend)
cd ../client
vercel --prod
```

### Opción 2: Script Automático

```bash
# Linux/Mac
chmod +x scripts/deploy.sh
./scripts/deploy.sh

# Windows
scripts/deploy.bat
```

## 🔄 Deploy Automático (Recomendado)

1. **Conecta tu repositorio:**
   - Ve a [Vercel Dashboard](https://vercel.com/dashboard)
   - Importa tu repositorio de GitHub
   - Crea dos proyectos: uno para `client` y otro para `server`

2. **Configura Build Settings:**

   **Frontend:**
   - Framework: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
   - Root Directory: `client`

   **Backend:**
   - Framework: Other
   - Build Command: `npm run vercel-build`
   - Output Directory: `api`
   - Install Command: `npm install`
   - Root Directory: `server`

3. **Configura Variables de Entorno:**
   - Agrega las variables en el dashboard de cada proyecto
   - Marca `DATABASE_URL` y `JWT_SECRET` como sensibles

## 📚 URLs de Ejemplo

Una vez deployado tendrás:
- **Frontend**: `https://sistema-ferreteria-client.vercel.app`
- **Backend**: `https://sistema-ferreteria-api.vercel.app`

## 🔐 Configuración de Seguridad

1. **CORS**: El backend está configurado para aceptar requests de `*.vercel.app`
2. **JWT**: Asegúrate de usar un JWT_SECRET fuerte
3. **Database**: Usa SSL/TLS para la conexión a la base de datos

## 🐛 Troubleshooting

### Error de Build
```bash
# Si hay errores de TypeScript
npm run build
# Revisa los errores y corrígelos
```

### Error de Database
```bash
# Verifica la connection string
npx prisma db push
```

### Error de CORS
- Verifica que el `VITE_API_BASE_URL` del frontend apunte a tu backend
- Revisa que el backend permita el dominio del frontend en CORS

## 📞 Soporte

Si tienes problemas:
1. Revisa los logs en Vercel Dashboard
2. Verifica las variables de entorno
3. Asegúrate de que la base de datos esté accesible

## 🎉 ¡Listo!

Tu aplicación debería estar corriendo en producción. Puedes:
- Gestionar usuarios y membresías
- Ver analytics en tiempo real
- Administrar productos y ventas
- Generar reportes

---

**Próximos pasos:**
- Configurar dominio personalizado
- Implementar monitoreo
- Configurar backups automáticos