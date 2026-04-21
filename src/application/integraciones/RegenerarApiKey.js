import jwt from 'jsonwebtoken';

/**
 * Caso de uso: Regenerar la API Key de una integración existente.
 * Invalida el token anterior y emite uno nuevo.
 */
export class RegenerarApiKey {
  /** @param {import('../../domain/integraciones/IIntegracionRepository.js').IIntegracionRepository} integracionRepo */
  constructor(integracionRepo) {
    this.integracionRepo = integracionRepo;
  }

  /**
   * @param {number} id
   * @returns {Promise<{ integracion: import('../../domain/integraciones/Integracion.js').Integracion, apiKey: string }>}
   */
  async ejecutar(id) {
    const integracion = await this.integracionRepo.buscarPorId(id);
    if (!integracion) throw new Error('Integración no encontrada.');

    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET no configurado en variables de entorno.');

    const apiKey = jwt.sign(
      {
        sub: `integracion:${integracion.id}`,
        type: 'api_key',
        nombre: integracion.nombre,
        permisos: integracion.permisos,
        integracionId: integracion.id,
        // iat nuevo invalida búsquedas por payload exacto
        regeneradoEn: Date.now(),
      },
      secret,
    );

    integracion.apiKey = apiKey;
    integracion.activo = true;
    const guardada = await this.integracionRepo.guardar(integracion);

    return { integracion: guardada, apiKey };
  }
}
