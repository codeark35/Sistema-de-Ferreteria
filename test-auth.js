const https = require('https');
const http = require('http');

function makeRequest(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          resolve(body);
        }
      });
    });
    
    req.on('error', reject);
    
    if (data) {
      req.write(data);
    }
    req.end();
  });
}

async function testAuth() {
  try {
    console.log('🔐 Probando login...');
    
    const loginOptions = {
      hostname: '127.0.0.1',
      port: 8080,
      path: '/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      }
    };
    
    const loginData = JSON.stringify({
      email: 'admin@ferreteria.com',
      password: 'admin123'
    });
    
    const loginResponse = await makeRequest(loginOptions, loginData);
    console.log('✅ Login exitoso:', loginResponse);
    
    const token = loginResponse.access_token;
    
    console.log('👤 Probando perfil...');
    
    const profileOptions = {
      hostname: '127.0.0.1',
      port: 8080,
      path: '/auth/profile',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      }
    };
    
    const profileResponse = await makeRequest(profileOptions);
    console.log('✅ Perfil obtenido:');
    console.log(JSON.stringify(profileResponse, null, 2));
    console.log('🏢 Entidad:', profileResponse.entity);
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

testAuth();
