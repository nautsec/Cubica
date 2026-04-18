export class ListarAsistencia {
  /** @param {import('../../domain/rrhh/IAsistenciaRepository.js').IAsistenciaRepository} asistenciaRepo */
  constructor(asistenciaRepo) {
    this.asistenciaRepo = asistenciaRepo;
  }

  async ejecutar(filtros = {}) {
    return this.asistenciaRepo.listar(filtros);
  }
}
