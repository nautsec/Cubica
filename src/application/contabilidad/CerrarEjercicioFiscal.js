import { AsientoContable } from '../../domain/contabilidad/AsientoContable.js';
import { LineaAsiento } from '../../domain/contabilidad/LineaAsiento.js';

/**
 * Caso de uso: CerrarEjercicioFiscal
 * Realiza el cierre de las cuentas de resultado (Ingresos, Costos y Gastos)
 * trasladando el saldo neto a la cuenta de patrimonio correspondiente
 * (Utilidad o Pérdida del Ejercicio).
 */
export class CerrarEjercicioFiscal {
  /**
   * @param {import('../../domain/contabilidad/ICuentaRepository.js').ICuentaRepository} cuentaRepo
   * @param {import('../../domain/contabilidad/IAsientoRepository.js').IAsientoRepository} asientoRepo
   */
  constructor(cuentaRepo, asientoRepo) {
    this.cuentaRepo = cuentaRepo;
    this.asientoRepo = asientoRepo;
  }

  /**
   * @param {{ anio: number }} params
   * @returns {Promise<AsientoContable>}
   */
  async ejecutar({ anio }) {
    if (!anio) {
      throw new Error('El año es requerido para realizar el cierre fiscal.');
    }

    // 1. Validar si ya existe un cierre para este ejercicio
    const periodoCierre = `${anio}-12`;
    const cierresExistentes = await this.asientoRepo.listar({ tipo: 'cierre', periodo: periodoCierre });
    if (cierresExistentes.length > 0) {
      throw new Error(`El ejercicio fiscal ${anio} ya ha sido cerrado.`);
    }

    // 2. Obtener cuentas de detalle y saldos acumulados del año
    // Nota: Se asume que obtenerSaldosPorCuenta con { anio } devuelve la suma de todo el año.
    const [cuentas, saldos] = await Promise.all([
      this.cuentaRepo.listar({ soloDetalle: true }),
      this.asientoRepo.obtenerSaldosPorCuenta({ anio }),
    ]);

    const porCuenta = new Map(saldos.map((s) => [s.cuentaId, s]));

    // 3. Filtrar cuentas de resultado e identificar utilidad/pérdida
    const cuentasResultado = cuentas.filter((c) =>
      ['ingreso', 'costo', 'gasto'].includes(c.tipo)
    );

    let totalIngresos = 0;
    let totalCostos = 0;
    let totalGastos = 0;
    const lineasCierre = [];

    for (const cuenta of cuentasResultado) {
      const s = porCuenta.get(cuenta.id) ?? { sumaDebe: 0, sumaHaber: 0 };
      
      // Saldo actual según naturaleza
      const saldoActual =
        cuenta.naturaleza() === 'deudor'
          ? s.sumaDebe - s.sumaHaber
          : s.sumaHaber - s.sumaDebe;

      if (saldoActual === 0) continue;

      if (cuenta.tipo === 'ingreso') totalIngresos += saldoActual;
      if (cuenta.tipo === 'costo') totalCostos += saldoActual;
      if (cuenta.tipo === 'gasto') totalGastos += saldoActual;

      // Para cerrar la cuenta, aplicamos el monto en el lado opuesto de su naturaleza
      if (cuenta.naturaleza() === 'deudor') {
        // Tiene saldo deudor (positivo en el DEBE). Para cerrar, acreditamos (HABER).
        lineasCierre.push(
          new LineaAsiento({
            cuentaId: cuenta.id,
            cuentaCodigo: cuenta.codigo,
            cuentaNombre: cuenta.nombre,
            haber: saldoActual,
          })
        );
      } else {
        // Tiene saldo acreedor (positivo en el HABER). Para cerrar, debitamos (DEBE).
        lineasCierre.push(
          new LineaAsiento({
            cuentaId: cuenta.id,
            cuentaCodigo: cuenta.codigo,
            cuentaNombre: cuenta.nombre,
            debe: saldoActual,
          })
        );
      }
    }

    if (lineasCierre.length === 0) {
      throw new Error(`No se encontraron movimientos de resultado para cerrar en el año ${anio}.`);
    }

    const utilidadNeta = totalIngresos - totalCostos - totalGastos;

    // 4. Registrar el resultado en patrimonio
    const codigoCuentaPatrimonio = utilidadNeta >= 0 ? '3.2.01.001' : '3.2.02.001';
    const cuentaPatrimonio = await this.cuentaRepo.buscarPorCodigo(codigoCuentaPatrimonio);

    if (!cuentaPatrimonio) {
      throw new Error(
        `No se encontró la cuenta de patrimonio ${codigoCuentaPatrimonio} para registrar el resultado del ejercicio.`
      );
    }

    if (utilidadNeta !== 0) {
      const montoAbs = Math.abs(utilidadNeta);
      if (utilidadNeta > 0) {
        // Utilidad: aumenta el patrimonio (HABER)
        lineasCierre.push(
          new LineaAsiento({
            cuentaId: cuentaPatrimonio.id,
            cuentaCodigo: cuentaPatrimonio.codigo,
            cuentaNombre: cuentaPatrimonio.nombre,
            haber: montoAbs,
          })
        );
      } else {
        // Pérdida: disminuye el patrimonio o aumenta cuenta de pérdida (DEBE)
        // La cuenta 3.2.02.001 (Pérdida del Ejercicio) es de naturaleza deudora en el plan SII.
        lineasCierre.push(
          new LineaAsiento({
            cuentaId: cuentaPatrimonio.id,
            cuentaCodigo: cuentaPatrimonio.codigo,
            cuentaNombre: cuentaPatrimonio.nombre,
            debe: montoAbs,
          })
        );
      }
    }

    // 5. Crear y guardar el asiento de cierre
    const asiento = new AsientoContable({
      concepto: `Cierre de Ejercicio Fiscal ${anio}`,
      tipo: 'cierre',
      fecha: `${anio}-12-31`,
      periodo: periodoCierre,
      lineas: lineasCierre,
      estado: 'confirmado',
    });

    asiento.validarPartidaDoble();

    return await this.asientoRepo.guardar(asiento);
  }
}
