import { eventBus } from './EventBus.js';
import { SequelizeGastoRepository } from '../repositories/SequelizeGastoRepository.js';
import { CrearAsiento } from '../../application/contabilidad/CrearAsiento.js';
import { SequelizeCuentaRepository } from '../repositories/SequelizeCuentaRepository.js';
import { SequelizeAsientoRepository } from '../repositories/SequelizeAsientoRepository.js';

// Códigos del Plan de Cuentas SII Chile
const CODIGO_CAJA_BANCOS = '1-01-001';
const CODIGO_GASTOS_BANCARIOS = '5-01-008'; // Asumido para comisiones

/**
 * Suscriptores del módulo de Banco.
 * Maneja la integración de conciliación con otros módulos y generación de asientos por comisiones.
 */
export const initializeBankSubscribers = () => {
  const gastoRepo = new SequelizeGastoRepository();
  const cuentaRepo = new SequelizeCuentaRepository();
  const asientoRepo = new SequelizeAsientoRepository();
  const crearAsiento = new CrearAsiento(asientoRepo, cuentaRepo);

  // 1. Escuchar cuando un movimiento bancario es conciliado con un GASTO
  eventBus.subscribe('MOVIMIENTO_BANCARIO_CONCILIADO', async (data) => {
    if (data.gastoId) {
      console.log(`[Banco] Gasto #${data.gastoId} conciliado. Actualizando estado si fuera necesario...`);
      // Nota: El modelo Gasto actual no tiene estado de pago, pero aquí se podría implementar.
    }

    // 2. Generar asiento contable por el movimiento bancario en sí si es un CARGO (comisión/interés) 
    // y NO está vinculado a una factura/gasto (es un gasto bancario puro)
    if (!data.facturaId && !data.gastoId && data.tipo === 'cargo') {
      console.log(`[Banco] Generando asiento por gasto bancario (Conciliación #${data.movimientoId})`);
      try {
        const [cuentaBanco, cuentaComision] = await Promise.all([
          cuentaRepo.buscarPorCodigo(CODIGO_CAJA_BANCOS),
          cuentaRepo.buscarPorCodigo(CODIGO_GASTOS_BANCARIOS),
        ]);

        if (!cuentaBanco || !cuentaComision) return;

        const hoy = new Date();
        await crearAsiento.ejecutar({
          fecha: hoy.toISOString().slice(0, 10),
          concepto: `Gasto Bancario / Comisión (Conciliación #${data.movimientoId})`,
          periodo: hoy.toISOString().slice(0, 7),
          lineas: [
            { cuentaId: cuentaComision.id, debe: Math.round(data.monto || 0), haber: 0 },
            { cuentaId: cuentaBanco.id, debe: 0, haber: Math.round(data.monto || 0) },
          ],
          confirmar: true,
        });
      } catch (err) {
        console.error(`[Banco] Error al generar asiento por comisión bancaria: ${err.message}`);
      }
    }
  });

  console.log('[Banco] Suscriptores de eventos inicializados.');
};
