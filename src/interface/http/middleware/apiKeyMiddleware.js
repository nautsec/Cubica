import jwt from 'jsonwebtoken';
import { SequelizeIntegracionRepository } from '../../../infrastructure/repositories/SequelizeIntegracionRepository.js';

const integracionRepo = new SequelizeIntegracionRepository();

/**
 * Middleware de autenticación para la API pública de Cúbica ERP.
 * Valida el JWT enviado como API Key en la cabecera Authorization: Bearer <token>.
 *
 * Flujo de validación:
 *  1. Extrae el Bearer token de la cabecera Authorization
 *  2. Verifica la firma JWT con JWT_SECRET
 *  3. Comprueba que payload.type === 'api_key'
 *  4. Consulta la base de datos y verifica que la integración esté activa
 *  5. Registra el timestamp de último uso
 *  6. Inyecta integracion en req.integracion para uso en controladores
 */
export async function requireApiKey(req, res, next) {
  const token = extractBearer(req.headers.authorization);

  if (!token) {
    return res.status(401).json({
      error: 'No autorizado',
      message: 'Se requiere API Key en la cabecera Authorization: Bearer <api_key>',
    });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({
      error: 'No autorizado',
      message: 'API Key inválida o malformada.',
    });
  }

  if (payload.type !== 'api_key' || !payload.integracionId) {
    return res.status(401).json({
      error: 'No autorizado',
      message: 'El token no corresponde a una API Key válida.',
    });
  }

  const integracion = await integracionRepo.buscarPorId(payload.integracionId);

  if (!integracion || !integracion.activo) {
    return res.status(401).json({
      error: 'No autorizado',
      message: 'La integración está revocada o no existe.',
    });
  }

  // Registrar último uso (sin bloquear la respuesta)
  integracion.registrarUso();
  integracionRepo.guardar(integracion).catch(() => { });

  req.integracion = integracion;
  next();
}

/**
 * Middleware de autorización por permiso de módulo dentro de la API.
 * Uso: requirePermiso('facturacion')
 * @param {string} modulo
 */
export function requirePermiso(modulo) {
  return (req, res, next) => {
    if (!req.integracion?.tienePermiso(modulo)) {
      return res.status(403).json({
        error: 'Acceso denegado',
        message: `Esta integración no tiene permiso para acceder al módulo "${modulo}".`,
      });
    }
    next();
  };
}

function extractBearer(header) {
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice(7);
}
