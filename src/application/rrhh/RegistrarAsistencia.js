import { Asistencia } from '../../domain/rrhh/Asistencia.js';

export class RegistrarAsistencia {
  /**
   * @param {import('../../domain/rrhh/IAsistenciaRepository.js').IAsistenciaRepository} asistenciaRepo
   * @param {import('../../domain/rrhh/IEmpleadoRepository.js').IEmpleadoRepository} empleadoRepo
   */
  constructor(asistenciaRepo, empleadoRepo) {
    this.asistenciaRepo = asistenciaRepo;
    this.empleadoRepo = empleadoRepo;
  }

  /**
   * Registra o actualiza (upsert) la asistencia de un empleado para una fecha.
   * @param {{ empleadoId: number, fecha: string, tipo: string, horasExtra?: number, observaciones?: string }} dto
   */
  async ejecutar(dto) {
    const empleado = await this.empleadoRepo.buscarPorId(dto.empleadoId);
    if (!empleado) throw new Error(`Empleado con id ${dto.empleadoId} no encontrado`);

    const asistencia = new Asistencia({
      empleadoId: Number(dto.empleadoId),
      fecha: dto.fecha,
      tipo: dto.tipo ?? 'presente',
      horasExtra: dto.horasExtra ?? 0,
      observaciones: dto.observaciones ?? null,
    });

    return this.asistenciaRepo.guardar(asistencia);
  }
}
