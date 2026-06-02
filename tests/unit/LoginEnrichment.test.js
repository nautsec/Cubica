import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { Login } from '../../src/application/auth/Login.js';
import { Usuario } from '../../src/domain/auth/Usuario.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function testLoginJWTEnrichment() {
  console.log('Testing: Login JWT Enrichment');
  
  const secret = 'test-secret';
  process.env.JWT_SECRET = secret;

  const passwordHash = await bcrypt.hash('password123', 10);
  const mockUsuario = new Usuario({
    id: 1,
    nombre: 'Test User',
    email: 'test@example.com',
    passwordHash,
    rol: 'operaciones',
    activo: true,
    esSuperAdmin: true,
    permisosRbac: ['users.create', 'users.read']
  });

  const usuarioRepo = {
    buscarPorEmail: async () => mockUsuario,
    guardar: async () => {}
  };

  const login = new Login(usuarioRepo);

  const result = await login.ejecutar({
    email: 'test@example.com',
    password: 'password123'
  });

  assert(typeof result.token === 'string', 'Should return a string token');
  
  const decoded = jwt.verify(result.token, secret);
  assert(decoded.nombre === 'Test User', 'JWT should contain nombre: "Test User"');
  assert(decoded.esSuperAdmin === true, 'JWT should contain esSuperAdmin: true');
  assert(Array.isArray(decoded.permisos), 'JWT should contain permisos array');
  assert(decoded.permisos.includes('users.create'), 'JWT should include users.create permission');
  assert(decoded.rol === 'operaciones', 'JWT should maintain legacy rol');

  assert(result.usuario.esSuperAdmin === true, 'Response user should contain esSuperAdmin');
  assert(result.usuario.permisos.length === 2, 'Response user should contain 2 permissions');
  
  console.log('✅ testLoginJWTEnrichment passed');
}

testLoginJWTEnrichment().catch(err => {
  console.error('❌ testLoginJWTEnrichment failed:', err.message);
  process.exit(1);
});
