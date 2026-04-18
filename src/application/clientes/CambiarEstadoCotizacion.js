export class CambiarEstadoCotizacion {
  /** @param {import('../../domain/clientes/ICotizacionRepository.js').ICotizacionRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {string|number} id
   * @param {string} nuevoEstado
   */
  async ejecutar(id, nuevoEstado) {
    const cotizacion = await this.repo.buscarPorId(id);
    if (!cotizacion) throw new Error('Cotización no encontrada.');

    cotizacion.cambiarEstado(nuevoEstado);
    return this.repo.guardar(cotizacion);
  }
}
