export class ObtenerIsapre {
  /** @param {import('../../domain/rrhh/IIsapreRepository.js').IIsapreRepository} isapreRepo */
  constructor(isapreRepo) {
    this.isapreRepo = isapreRepo;
  }

  async ejecutar(id) {
    const isapre = await this.isapreRepo.buscarPorId(id);
    if (!isapre) throw new Error(`Isapre con id ${id} no encontrada.`);
    return isapre;
  }
}
