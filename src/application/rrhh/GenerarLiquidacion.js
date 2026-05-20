import { Liquidacion } from '../../domain/rrhh/Liquidacion.js';
import { valorHoraExtra } from '../../domain/rrhh/Empleado.js';
import { eventBus } from '../../infrastructure/events/EventBus.js';

export class GenerarLiquidacion {
  /**
   * @param {import('../../domain/rrhh/ILiquidacionRepository.js').ILiquidacionRepository} liquidacionRepo
   * @param {import('../../domain/rrhh/IEmpleadoRepository.js').IEmpleadoRepository} empleadoRepo
   * @param {import('../../domain/rrhh/IAsistenciaRepository.js').IAsistenciaRepository} asistenciaRepo
   */
  constructor(liquidacionRepo, empleadoRepo, asistenciaRepo) {
    this.liquidacionRepo = liquidacionRepo;
    this.empleadoRepo = empleadoRepo;
    this.asistenciaRepo = asistenciaRepo;
  }

  /**
   * Genera una liquidación borrador para un empleado en un período.
   * Si ya existe una en estado borrador, la reemplaza.
   *
   * @param {{
   *   empleadoId: number,
   *   periodo: string,        // AAAAMM
   *   diasHabiles?: number,   // Días hábiles del mes (default 30)
   *   bonoProduccion?: number,
   *   bonoAsistencia?: number,
   *   otrosHaberes?: number,
   *   montoImpuesto?: number,
   *   otrosDescuentos?: number,
   *   notas?: string,
   * }} dto
   */
  async ejecutar(dto) {
    const empleado = await this.empleadoRepo.buscarPorId(dto.empleadoId);
    if (!empleado) throw new Error(`Empleado con id ${dto.empleadoId} no encontrado`);

    // Verificar si ya existe liquidación no borrador
    const existente = await this.liquidacionRepo.buscarPorEmpleadoYPeriodo(
      dto.empleadoId, dto.periodo,
    );
    if (existente && existente.estado !== 'borrador') {
      throw new Error(
        `Ya existe una liquidación ${existente.estado} para el período ${dto.periodo}. ` +
        'Solo se puede regenerar si está en estado borrador.',
      );
    }

    // Obtener asistencia del período para calcular días trabajados y horas extra
    const registrosAsistencia = await this.asistenciaRepo.listarPorEmpleadoYPeriodo(
      dto.empleadoId, dto.periodo,
    );

    const diasTrabajados = registrosAsistencia.filter((a) => a.esDiaTrabajado).length;
    const totalHorasExtra = registrosAsistencia.reduce((sum, a) => sum + a.horasExtra, 0);
    const diasHabiles = Number(dto.diasHabiles ?? 30);

    // Calcular valor hora extra según Código del Trabajo (art. 32)
    const valorHoraExtraCalculado = valorHoraExtra(empleado.sueldoBase);

    const liq = new Liquidacion({
      id: existente?.id ?? null,
      empleadoId: Number(dto.empleadoId),
      periodo: dto.periodo,
      sueldoBase: empleado.sueldoBase,
      diasTrabajados,
      diasHabiles,
      horasExtra: totalHorasExtra,
      valorHoraExtra: valorHoraExtraCalculado,
      bonoProduccion: dto.bonoProduccion ?? 0,
      bonoAsistencia: dto.bonoAsistencia ?? 0,
      otrosHaberes: dto.otrosHaberes ?? 0,
      tasaAfp: empleado.tasaAfp,
      tasaSalud: empleado.tasaSalud,
      montoImpuesto: dto.montoImpuesto ?? 0,
      otrosDescuentos: dto.otrosDescuentos ?? 0,
      estado: 'borrador',
      notas: dto.notas ?? null,
    });

    liq.recalcular({ tipoContrato: empleado.tipoContrato });
    const guardada = await this.liquidacionRepo.guardar(liq);

    // Emitir evento para automatización (ej: centralización contable en borrador o avisos)
    await eventBus.publish('LIQUIDACION_GENERADA', guardada);

    return guardada;
  }
}
