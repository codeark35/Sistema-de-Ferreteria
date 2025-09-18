// Script temporal para probar el endpoint de autenticación
import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8080';

async function testLogin() {
  try {
    console.log('🔐 Probando login...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@ferreteria.com',
      password: 'admin123'
    });
    
    console.log('✅ Login exitoso:', loginResponse.data);
    
    const token = loginResponse.data.access_token;
    
    console.log('👤 Probando perfil...');
    const profileResponse = await axios.get(`${API_BASE_URL}/auth/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ Perfil obtenido:', profileResponse.data);
    console.log('🏢 Entidad:', profileResponse.data.entity);
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testLogin();
