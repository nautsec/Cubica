export class ObtenerConfiguracion {
  /** @param {import('../../domain/admin/IConfiguracionRepository.js').IConfiguracionRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @returns {Promise<import('../../domain/admin/Configuracion.js').Configuracion[]>}
   */
  async ejecutar() {
    return this.repo.obtener();
  }
}
