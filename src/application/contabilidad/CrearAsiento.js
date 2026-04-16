import { AsientoContable } from '../../domain/contabilidad/AsientoContable.js';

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
   *           lineas: Array<{cuentaId: number, debe: number, haber: number}>,
   *           confirmar?: boolean }} dto
   */
  async ejecutar(dto) {
    for (const linea of dto.lineas) {
      const cuenta = await this.cuentaRepo.buscarPorId(Number(linea.cuentaId));
      if (!cuenta) {
        throw new Error(`Cuenta con ID ${linea.cuentaId} no encontrada.`);
      }
      if (!cuenta.esDetalle) {
        throw new Error(`La cuenta "${cuenta.nombre}" es de grupo y no admite movimientos directos.`);
      }
      if (!cuenta.activa) {
        throw new Error(`La cuenta "${cuenta.nombre}" está inactiva.`);
      }
    }

    const asiento = new AsientoContable({
      fecha: dto.fecha,
      concepto: dto.concepto.trim(),
      lineas: dto.lineas,
      periodo: dto.periodo,
    });

    if (dto.confirmar) {
      asiento.confirmar();
    }

    return this.asientoRepo.guardar(asiento);
  }
}
