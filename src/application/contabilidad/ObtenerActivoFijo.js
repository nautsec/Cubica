export class ObtenerActivoFijo {
  /**
   * @param {import('../../domain/contabilidad/IActivoFijoRepository.js').IActivoFijoRepository} activoRepo
   */
  constructor(activoRepo) {
    this.activoRepo = activoRepo;
  }

  /**
   * @param {{ id: number|string }} params
   * @returns {Promise<{ activo: import('../../domain/contabilidad/ActivoFijo.js').ActivoFijo, depreciaciones: object[] }>}
   */
  async ejecutar({ id }) {
    const activo = await this.activoRepo.buscarPorId(Number(id));
    if (!activo) throw new Error('Activo fijo no encontrado.');
    const depreciaciones = await this.activoRepo.listarDepreciaciones(activo.id);
    return { activo, depreciaciones };
  }
}
