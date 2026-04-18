/**
 * Middleware de autorización por rol — Cúbica ERP
 *
 * Punto de entrada canónico para el control de acceso basado en roles.
 * Re-exporta `requireRol` del middleware de autenticación para mantener
 * compatibilidad y un único punto de configuración de seguridad.
 *
 * Uso en routers:
 *   import { requireRol } from '../middlewares/authorizationMiddleware.js';
 *   router.use(requireRol('administracion'));
 *   router.use(requireRol('administracion', 'contador'));
 */

export { requireAuth, requireRol } from '../middleware/authMiddleware.js';

/**
 * Middleware que redirige a /sin-acceso cuando el usuario no tiene el rol requerido.
 * Versión con redirección explícita a la vista de error amigable.
 *
 * @param {...string} roles Roles que tienen acceso
 * @returns {import('express').RequestHandler}
 */
export function requireRolConRedirecto(...roles) {
  return (req, res, next) => {
    const usuario = res.locals.usuario;

    if (!usuario) return res.redirect('/login');

    if (!roles.includes(usuario.rol)) {
      return res.status(403).render('errors/sin-acceso', {
        title: 'Acceso denegado',
        breadcrumb: [{ label: 'Error', href: '#' }],
        usuario: res.locals.usuario,
        rolesRequeridos: roles,
      });
    }

    next();
  };
}
