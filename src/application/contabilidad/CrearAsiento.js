import { AsientoContable } from '../../domain/contabilidad/AsientoContable.js';
import { AsientoInvalidoError } from '../../domain/contabilidad/errors/AsientoInvalidoError.js';

export class CrearAsiento {
  /**
   * @param {import('../../domain/contabilidad/IAsientoRepository.js').IAsientoRepository} asientoRepo
   * @param {import('../../domain/contabilidad/ICuentaRepository.js').ICuentaRepository} cuentaRepo
   */
  constructor(asientoRepo, cuentaRepo) {
    this.asientoRepo = asientoRepo;
    this.cuentaRepo = cuentaRepo;
  }

  /**
   * @param {{ fecha: string, concepto: string, periodo: string,
   *           tipo?: 'diario'|'ajuste'|'apertura'|'cierre',
   *           lineas: Array<{cuentaId: number, debe: number, haber: number}>,
   *           confirmar?: boolean, facturaId?: number, gastoId?: number }} dto
   * @throws {AsientoInvalidoError} si la partida doble no cuadra
   */
  async ejecutar(dto) {
    for (const linea of dto.lineas) {
      const cuenta = await this.cuentaRepo.buscarPorId(Number(linea.cuentaId));
      if (!cuenta) {
        throw new AsientoInvalidoError(`Cuenta con ID ${linea.cuentaId} no encontrada.`);
      }
      if (!cuenta.esDetalle) {
        throw new AsientoInvalidoError(`La cuenta "${cuenta.nombre}" es de grupo y no admite movimientos directos.`);
      }
      if (!cuenta.activa) {
        throw new AsientoInvalidoError(`La cuenta "${cuenta.nombre}" está inactiva.`);
      }
    }

    const asiento = new AsientoContable({
      fecha: dto.fecha,
      concepto: dto.concepto.trim(),
      tipo: dto.tipo ?? 'diario',
      lineas: dto.lineas,
      periodo: dto.periodo,
      facturaId: dto.facturaId,
      gastoId: dto.gastoId,
    });

    if (dto.confirmar) {
      asiento.confirmar(); // lanza AsientoInvalidoError si no cuadra
    } else {
      // Validación mínima incluso en borrador
      asiento.validar();
    }

    return this.asientoRepo.guardar(asiento);
  }
}

export { AsientoInvalidoError };
