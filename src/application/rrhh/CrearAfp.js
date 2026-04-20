import { Afp } from '../../domain/rrhh/Afp.js';

export class CrearAfp {
  /** @param {import('../../domain/rrhh/IAfpRepository.js').IAfpRepository} afpRepo */
  constructor(afpRepo) {
    this.afpRepo = afpRepo;
  }

  /**
   * @param {{
   *   codigo: string,
   *   nombre: string,
   *   cotizacionObligatoria?: number,
   *   comision: number,
   *   estado?: string,
   *   vigenciaDesde?: string|Date,
   *   vigenciaHasta?: string|Date
   * }} dto
   */
  async ejecutar(dto) {
    // Verificar que no exista AFP con mismo código
    const existente = await this.afpRepo.buscarPorCodigo(dto.codigo);
    if (existente) {
      throw new Error(`Ya existe una AFP con código ${dto.codigo}`);
    }

    const afp = new Afp(dto);
    return this.afpRepo.guardar(afp);
  }
}
