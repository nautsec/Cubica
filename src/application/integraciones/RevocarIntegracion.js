/**
 * Caso de uso: Revocar (desactivar) una integración existente.
 * La API Key del JWT queda inválida porque el middleware verifica
 * el campo `activo` en la base de datos.
 */
export class RevocarIntegracion {
  /** @param {import('../../domain/integraciones/IIntegracionRepository.js').IIntegracionRepository} integracionRepo */
  constructor(integracionRepo) {
    this.integracionRepo = integracionRepo;
  }

  /** @param {number} id */
  async ejecutar(id) {
    const integracion = await this.integracionRepo.buscarPorId(id);
    if (!integracion) throw new Error('Integración no encontrada.');
    integracion.revocar();
    return this.integracionRepo.guardar(integracion);
  }
}
