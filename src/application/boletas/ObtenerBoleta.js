/**
 * Caso de uso: obtener el detalle de una boleta electrónica por ID.
 */
export class ObtenerBoleta {
  /** @param {import('../../domain/boletas/IBoletaRepository.js').IBoletaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {string|number} id
   * @returns {Promise<import('../../domain/boletas/Boleta.js').Boleta>}
   * @throws {Error} Si la boleta no existe
   */
  async ejecutar(id) {
    const boleta = await this.repo.buscarPorId(id);
    if (!boleta) throw new Error(`Boleta con ID ${id} no encontrada.`);
    return boleta;
  }
}
