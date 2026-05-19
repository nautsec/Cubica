import { eventBus } from '../../infrastructure/events/EventBus.js';
import { ObtenerSugerenciasConciliacion } from './ObtenerSugerenciasConciliacion.js';

/**
 * Caso de Uso: AutoConciliarMovimientos
 *
 * Automatiza el proceso de conciliación bancaria analizando movimientos pendientes
 * y aplicando reglas de negocio para emparejarlos con facturas o gastos de forma segura.
 */
export class AutoConciliarMovimientos {
  /**
   * @param {import('../../domain/banco/IMovimientoBancarioRepository.js').IMovimientoBancarioRepository} movimientoRepo
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} facturaRepo
   * @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} gastoRepo
   */
  constructor(movimientoRepo, facturaRepo, gastoRepo) {
    this.movimientoRepo = movimientoRepo;
    this.sugerenciasService = new ObtenerSugerenciasConciliacion(facturaRepo, gastoRepo);
  }

  /**
   * Ejecuta el proceso de auto-conciliación para todos los movimientos pendientes.
   * @returns {Promise<{ auto_rut: number, auto_nombre: number, errores: number }>}
   */
  async ejecutar() {
    const pendientes = await this.movimientoRepo.listar({ conciliado: false });
    const resultados = { auto_rut: 0, auto_nombre: 0, errores: 0 };

    for (const mov of pendientes) {
      try {
        const { facturas, gastos } = await this.sugerenciasService.ejecutar(mov);
        const todas = [...facturas, ...gastos];

        // 1. Prioridad RUT (Nivel 3)
        // Somos estrictos: si hay exactamente UN match de nivel 3, conciliamos.
        const matchesRUT = todas.filter(s => s.confianza.nivel === 3);
        if (matchesRUT.length === 1) {
          await this.#conciliar(mov.id, matchesRUT[0], 'auto_rut');
          resultados.auto_rut++;
          continue;
        }

        // 2. Prioridad Nombre (Nivel 2)
        // Si no hubo match por RUT, buscamos si hay exactamente UN match por nombre.
        const matchesNombre = todas.filter(s => s.confianza.nivel === 2);
        if (matchesNombre.length === 1) {
          await this.#conciliar(mov.id, matchesNombre[0], 'auto_nombre');
          resultados.auto_nombre++;
          continue;
        }

        // Si hay ambigüedad (múltiples matches al mismo nivel) o solo Nivel 1, saltamos.
      } catch (err) {
        console.error(`Error en auto-conciliación de movimiento ${mov.id}: ${err.message}`);
        resultados.errores++;
      }
    }

    return resultados;
  }

  /**
   * Realiza la conciliación efectiva y publica el evento.
   * @param {string} movId - ID del movimiento bancario
   * @param {any} sugerencia - La sugerencia elegida para conciliar
   * @param {'auto_rut' | 'auto_nombre'} metodo - Método de conciliación utilizado
   */
  async #conciliar(movId, sugerencia, metodo) {
    // Heurística: las facturas tienen 'numero', los gastos tienen 'folio'.
    const isFactura = sugerencia.numero !== undefined;
    
    const data = {
      facturaId: isFactura ? sugerencia.id : null,
      gastoId: !isFactura ? sugerencia.id : null,
      metodoConciliacion: metodo,
      conciliadoPor: 'sistema'
    };

    // Actualizar en repositorio
    await this.movimientoRepo.conciliar(movId, data);

    // Notificar al sistema
    await eventBus.publish('MOVIMIENTO_BANCARIO_CONCILIADO', { 
      movimientoId: movId, 
      ...data 
    });
  }
}
