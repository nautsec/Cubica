import jwt from 'jsonwebtoken';

/**
 * Middleware de autenticación JWT para rutas Express.
 * Lee el token desde la cookie `token` (HttpOnly) o cabecera Authorization Bearer.
 * Si no hay token válido → redirige a /login.
 */
export function requireAuth(req, res, next) {
  const token = req.cookies?.token ?? extractBearer(req.headers.authorization);

  if (!token) return res.redirect('/login');

  try {
    const secret = process.env.JWT_SECRET;
    const payload = jwt.verify(token, secret);
    res.locals.usuario = payload; // disponible en todas las vistas EJS
    next();
  } catch {
    res.clearCookie('token');
    return res.redirect('/login');
  }
}

/**
 * Middleware de autorización por rol.
 * Uso: requireRol('admin') o requireRol('admin', 'contador')
 */
export function requireRol(...roles) {
  return (req, res, next) => {
    const usuario = res.locals.usuario;
    // Si no hay sesión activa, redirigir a login (no 403)
    if (!usuario) return res.redirect('/login');
    if (!roles.includes(usuario.rol)) {
      return res.status(403).render('403', {
        title: 'Acceso denegado',
        breadcrumb: [{ label: 'Error', href: '#' }],
        usuario: res.locals.usuario,
      });
    }
    next();
  };
}

/**
 * Middleware de autorización por permiso dinámico (RBAC).
 * Si el usuario es superAdmin, tiene acceso total.
 */
export function requirePermission(permissionCode) {
  return (req, res, next) => {
    const usuario = res.locals.usuario;
    if (!usuario) return res.redirect('/login');
    if (usuario.esSuperAdmin) return next();
    if (usuario.permisos && usuario.permisos.includes(permissionCode)) {
      return next();
    }
    return res.status(403).render('403', {
      title: 'Acceso denegado',
      breadcrumb: [{ label: 'Error', href: '#' }],
      usuario: res.locals.usuario,
    });
  };
}

function extractBearer(header) {
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice(7);
}
