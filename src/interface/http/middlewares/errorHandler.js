import logger from '../../../infrastructure/logging/logger.js';
import { DteValidationError } from '../../../domain/facturacion/errors/DteValidationError.js';
import { ClienteInvalidoError } from '../../../domain/clientes/errors/ClienteInvalidoError.js';
import { AsientoInvalidoError } from '../../../domain/contabilidad/errors/AsientoInvalidoError.js';

/**
 * Middleware centralizado de manejo de errores en Express.
 * Mapea excepciones del dominio a códigos de estado HTTP estandarizados.
 */
export function errorHandler(err, req, res, _next) {
  let status = 500;
  let mensaje = err.message || 'Error interno del servidor';
  let detalles = null;

  if (err instanceof DteValidationError) {
    status = 422;
    mensaje = 'Error de validación de documento tributario (SII)';
    detalles = err.errores;
  } else if (err instanceof ClienteInvalidoError || err instanceof AsientoInvalidoError) {
    status = 400;
  } else if (err.name === 'UnauthorizedError' || mensaje.toLowerCase().includes('no autenticado') || mensaje.toLowerCase().includes('token inválido')) {
    status = 401;
  } else if (err.name === 'ForbiddenError' || mensaje.toLowerCase().includes('acceso denegado') || mensaje.toLowerCase().includes('permiso insuficiente')) {
    status = 403;
  } else if (mensaje.toLowerCase().includes('no encontrado') || mensaje.toLowerCase().includes('no encontrada') || mensaje.toLowerCase().includes('not found')) {
    status = 404;
  } else if (err.status && typeof err.status === 'number') {
    status = err.status;
  }

  // Log estructurado del error
  logger.error(`[HTTP Error] ${req.method} ${req.originalUrl} - ${status} ${mensaje}`, {
    status,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    err,
  });

  // Respuesta según Content-Type o prefijo de ruta API
  if (req.originalUrl.startsWith('/api/') || req.xhr || req.headers.accept?.includes('application/json')) {
    return res.status(status).json({
      error: mensaje,
      ...(detalles ? { detalles } : {}),
      status,
    });
  }

  // Vista EJS para navegadores
  if (status === 404) {
    return res.status(404).render('404', { title: 'Página no encontrada', breadcrumb: [] });
  }

  if (status === 403) {
    return res.status(403).render('403', { title: 'Acceso denegado', breadcrumb: [] });
  }

  return res.status(status).render('500', {
    title: 'Error en el servidor',
    breadcrumb: [{ label: 'Error', href: '#' }],
    status,
    mensaje,
    hint: status === 422 ? 'Revise los datos del documento tributario e intente nuevamente.' : undefined,
  });
}
