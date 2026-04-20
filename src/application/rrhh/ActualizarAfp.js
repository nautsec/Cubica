import { Afp } from '../../domain/rrhh/Afp.js';

export class ActualizarAfp {
  /** @param {import('../../domain/rrhh/IAfpRepository.js').IAfpRepository} afpRepo */
  constructor(afpRepo) {
    this.afpRepo = afpRepo;
  }

  async ejecutar(id, cambios) {
    const actual = await this.afpRepo.buscarPorId(id);
    if (!actual) throw new Error(`AFP con id ${id} no encontrada.`);

    // Si se cambia el código, verificar que no exista otro con ese código
    if (cambios.codigo && cambios.codigo !== actual.codigo) {
      const existente = await this.afpRepo.buscarPorCodigo(cambios.codigo);
      if (existente) {
        throw new Error(`Ya existe una AFP con código ${cambios.codigo}`);
      }
    }

    const actualizado = new Afp({ ...actual, ...cambios, id: actual.id });
    return this.afpRepo.guardar(actualizado);
  }
}
