export class EstablecerPlantillaDefault {
  /** @param {import('../../domain/admin/IPlantillaRepository.js').IPlantillaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * Marca una plantilla como default para su tipo, desmarcando las demás.
   * @param {number} id
   * @returns {Promise<{ ok: boolean, error?: string }>}
   */
  async ejecutar(id) {
    const plantilla = await this.repo.buscarPorId(id);
    if (!plantilla) return { ok: false, error: 'Plantilla no encontrada.' };

    await this.repo.establecerDefault(id, plantilla.tipo);
    return { ok: true };
  }
}
