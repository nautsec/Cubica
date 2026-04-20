export class ObtenerAfp {
  /** @param {import('../../domain/rrhh/IAfpRepository.js').IAfpRepository} afpRepo */
  constructor(afpRepo) {
    this.afpRepo = afpRepo;
  }

  async ejecutar(id) {
    const afp = await this.afpRepo.buscarPorId(id);
    if (!afp) throw new Error(`AFP con id ${id} no encontrada.`);
    return afp;
  }
}
