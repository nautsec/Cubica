import { eventBus } from './EventBus.js';
import { CambiarEstadoFactura } from '../../application/facturacion/CambiarEstadoFactura.js';
import { SequelizeFacturaRepository } from '../repositories/SequelizeFacturaRepository.js';

/**
 * Suscriptores del módulo de Facturación.
 * Reaccionan a eventos del sistema para actualizar el estado de los DTEs.
 */
export const initializeBillingSubscribers = () => {
  const facturaRepo = new SequelizeFacturaRepository();
  const cambiarEstado = new CambiarEstadoFactura(facturaRepo);

  // 1. Escuchar cuando un movimiento bancario es conciliado con una factura
  eventBus.subscribe('MOVIMIENTO_BANCARIO_CONCILIADO', async (data) => {
    if (data.facturaId) {
      console.log(`[Facturación] Movimiento bancario vinculado a Factura #${data.facturaId}. Marcando como pagada...`);
      try {
        await cambiarEstado.ejecutar({ 
          facturaId: data.facturaId, 
          accion: 'pagar' 
        });
        console.log(`[Facturación] Factura #${data.facturaId} marcada como pagada exitosamente.`);
      } catch (err) {
        console.error(`[Facturación] Error al marcar factura como pagada tras conciliación: ${err.message}`);
      }
    }
  });

  console.log('[Facturación] Suscriptores de eventos inicializados.');
};
