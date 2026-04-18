export class ActualizarOportunidad {
  /** @param {import('../../domain/clientes/IOportunidadRepository.js').IOportunidadRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  async ejecutar(id, dto) {
    const oportunidad = await this.repo.buscarPorId(id);
    if (!oportunidad) throw new Error('Oportunidad no encontrada.');

    if (dto.titulo !== undefined) oportunidad.titulo = dto.titulo;
    if (dto.descripcion !== undefined) oportunidad.descripcion = dto.descripcion || null;
    if (dto.valorEstimado !== undefined) oportunidad.valorEstimado = Math.round(Number(dto.valorEstimado));
    if (dto.probabilidad !== undefined) oportunidad.probabilidad = Number(dto.probabilidad);
    if (dto.fechaCierreEstimada !== undefined) oportunidad.fechaCierreEstimada = dto.fechaCierreEstimada || null;
    if (dto.responsable !== undefined) oportunidad.responsable = dto.responsable || null;
    if (dto.notas !== undefined) oportunidad.notas = dto.notas || null;

    return this.repo.guardar(oportunidad);
  }
}
