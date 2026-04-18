export class CambiarEtapaOportunidad {
  /** @param {import('../../domain/clientes/IOportunidadRepository.js').IOportunidadRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {string|number} id
   * @param {string} nuevaEtapa
   */
  async ejecutar(id, nuevaEtapa) {
    const oportunidad = await this.repo.buscarPorId(id);
    if (!oportunidad) throw new Error('Oportunidad no encontrada.');

    oportunidad.cambiarEtapa(nuevaEtapa);
    return this.repo.guardar(oportunidad);
  }
}
