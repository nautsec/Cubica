export class ListarPlantillas {
  /** @param {import('../../domain/admin/IPlantillaRepository.js').IPlantillaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /** @returns {Promise<import('../../domain/admin/PlantillaDocumento.js').PlantillaDocumento[]>} */
  async ejecutar() {
    return this.repo.listar();
  }
}
