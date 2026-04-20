import { Isapre } from '../../domain/rrhh/Isapre.js';

export class ActualizarIsapre {
  /** @param {import('../../domain/rrhh/IIsapreRepository.js').IIsapreRepository} isapreRepo */
  constructor(isapreRepo) {
    this.isapreRepo = isapreRepo;
  }

  async ejecutar(id, cambios) {
    const actual = await this.isapreRepo.buscarPorId(id);
    if (!actual) throw new Error(`Isapre con id ${id} no encontrada.`);

    // Si se cambia el código, verificar que no exista otro con ese código
    if (cambios.codigo && cambios.codigo !== actual.codigo) {
      const existente = await this.isapreRepo.buscarPorCodigo(cambios.codigo);
      if (existente) {
        throw new Error(`Ya existe una Isapre con código ${cambios.codigo}`);
      }
    }

    const actualizado = new Isapre({ ...actual, ...cambios, id: actual.id });
    return this.isapreRepo.guardar(actualizado);
  }
}
