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
};
