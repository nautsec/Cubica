import { requirePermission } from '../../src/interface/http/middleware/authMiddleware.js';

const req = {};
let resStatus = 0;
let resRender = '';
let nextCalled = false;
const res = {
  locals: { usuario: { permisos: ['ventas:ver'], esSuperAdmin: false } },
  status: (code) => { resStatus = code; return res; },
  render: (view) => { resRender = view; },
  redirect: () => {}
};
const next = () => { nextCalled = true; };

try {
  const middleware = requirePermission('ventas:ver');
  if (typeof middleware !== 'function') throw new Error('requirePermission should return a function');
  
  middleware(req, res, next);
  if (!nextCalled) throw new Error('Should call next when permission is present');
  
  // Test access denied
  nextCalled = false;
  requirePermission('permiso:inexistente')(req, res, next);
  if (nextCalled) throw new Error('Should NOT call next when permission is missing');
  if (resStatus !== 403) throw new Error('Should return 403 status');

  console.log('Middleware logic tests passed');
} catch (e) {
  console.error('Test failed:', e.message);
  process.exit(1);
}
