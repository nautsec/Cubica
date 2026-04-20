import { Isapre } from '../../domain/rrhh/Isapre.js';

export class CrearIsapre {
  /** @param {import('../../domain/rrhh/IIsapreRepository.js').IIsapreRepository} isapreRepo */
  constructor(isapreRepo) {
    this.isapreRepo = isapreRepo;
  }

  /**
   * @param {{
   *   codigo: string,
   *   nombre: string,
   *   estado?: string
   * }} dto
   */
  async ejecutar(dto) {
    // Verificar que no exista Isapre con mismo código
    const existente = await this.isapreRepo.buscarPorCodigo(dto.codigo);
    if (existente) {
      throw new Error(`Ya existe una Isapre con código ${dto.codigo}`);
    }

    const isapre = new Isapre(dto);
    return this.isapreRepo.guardar(isapre);
  }
}
