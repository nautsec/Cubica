import jwt from 'jsonwebtoken';
import { Integracion } from '../../domain/integraciones/Integracion.js';

/**
 * Caso de uso: Crear una nueva integración y generar su API Key (JWT).
 * El JWT no tiene expiración — se revoca explícitamente desde la UI.
 */
export class CrearIntegracion {
  /** @param {import('../../domain/integraciones/IIntegracionRepository.js').IIntegracionRepository} integracionRepo */
  constructor(integracionRepo) {
    this.integracionRepo = integracionRepo;
  }

  /**
   * @param {{ nombre: string, descripcion?: string, permisos: string[], creadoPor: number }} dto
   * @returns {Promise<{ integracion: Integracion, apiKey: string }>}
   */
  async ejecutar({ nombre, descripcion, permisos, creadoPor }) {
    const integracion = new Integracion({ nombre, descripcion, permisos, creadoPor });

    // Persistir primero para obtener el ID
    const guardada = await this.integracionRepo.guardar(integracion);

    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET no configurado en variables de entorno.');

    // JWT de larga duración sin expiración — se revoca desactivando la integración en DB
    const apiKey = jwt.sign(
      {
        sub: `integracion:${guardada.id}`,
        type: 'api_key',
        nombre: guardada.nombre,
        permisos: guardada.permisos,
        integracionId: guardada.id,
      },
      secret,
    );

    guardada.apiKey = apiKey;
    await this.integracionRepo.guardar(guardada);

    return { integracion: guardada, apiKey };
  }
}
