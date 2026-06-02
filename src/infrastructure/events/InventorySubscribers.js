import { eventBus } from './EventBus.js';
import { RegistrarMovimiento } from '../../application/inventario/RegistrarMovimiento.js';
import { SequelizeProductoRepository } from '../repositories/SequelizeProductoRepository.js';
import { SequelizeMovimientoRepository } from '../repositories/SequelizeMovimientoRepository.js';

export const initializeInventorySubscribers = () => {
  const productoRepo = new SequelizeProductoRepository();
  const movimientoRepo = new SequelizeMovimientoRepository();
  const registrarMovimiento = new RegistrarMovimiento(productoRepo, movimientoRepo);

  eventBus.subscribe('ORDEN_COMPRA_RECIBIDA', async (orden) => {
    console.log(`[Inventario] Procesando recepción de OC #${orden.numero}`);
    const lineasConProducto = orden.lineas.filter(l => l.productoId != null);
    
    for (const linea of lineasConProducto) {
       try {
         await registrarMovimiento.ejecutar({
           productoId: linea.productoId,
           tipo: 'entrada',
           cantidad: linea.cantidad,
           motivo: 'recepcion_oc',
           referencia: `OC-${String(orden.numero).padStart(4, '0')}`,
           proyectoId: orden.proyectoId || null
         });
       } catch (err) {
         console.error(`[Inventario] Error actualizando stock para producto ${linea.productoId}: ${err.message}`);
       }
    }
  });

  // Suscribirse a emisión de Facturas para rebajar stock
  eventBus.subscribe('FACTURA_EMITIDA', async (factura) => {
    console.log(`[Inventario] Procesando salida por Factura #${factura.numero}`);
    const itemsConProducto = factura.items.filter(item => item.productoId != null);

    for (const item of itemsConProducto) {
      try {
        await registrarMovimiento.ejecutar({
          productoId: item.productoId,
          tipo: 'salida',
          cantidad: item.cantidad,
          motivo: 'venta_factura',
          referencia: `Factura ${factura.numero}`,
        });
      } catch (err) {
        console.error(`[Inventario] Error rebajando stock por factura ${factura.numero}: ${err.message}`);
      }
    }
  });

  // Suscribirse a emisión de Boletas para rebajar stock
  eventBus.subscribe('BOLETA_EMITIDA', async (boleta) => {
    console.log(`[Inventario] Procesando salida por Boleta #${boleta.numero}`);
    const itemsConProducto = boleta.items.filter(item => item.productoId != null);

    for (const item of itemsConProducto) {
      try {
        await registrarMovimiento.ejecutar({
          productoId: item.productoId,
          tipo: 'salida',
          cantidad: item.cantidad,
          motivo: 'venta_boleta',
          referencia: `Boleta ${boleta.numero}`,
        });
      } catch (err) {
        console.error(`[Inventario] Error rebajando stock por boleta ${boleta.numero}: ${err.message}`);
      }
    }
  });
};
