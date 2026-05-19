import { eventBus } from './EventBus.js';
import { CrearGasto } from '../../application/gastos/CrearGasto.js';
import { SequelizeGastoRepository } from '../repositories/SequelizeGastoRepository.js';
import { SequelizeProveedorRepository } from '../repositories/SequelizeProveedorRepository.js';

/**
 * Suscriptores del módulo de Gastos.
 */
export const initializeExpenseSubscribers = () => {
  const gastoRepo = new SequelizeGastoRepository();
  const proveedorRepo = new SequelizeProveedorRepository();
  const crearGasto = new CrearGasto(gastoRepo);

  // Al recibir una Orden de Compra, crear un Gasto automáticamente
  eventBus.subscribe('ORDEN_COMPRA_RECIBIDA', async (orden) => {
    console.log(`[Gastos] Recibida OC #${orden.numero}. Generando gasto automático...`);
    
    try {
      const proveedor = await proveedorRepo.buscarPorId(orden.proveedorId);
      const rutProveedor = proveedor ? proveedor.rut : '76.000.000-1'; // Default genérico si no existe
      
      await crearGasto.ejecutar({
        rutProveedor,
        nombreProveedor: `OC-${String(orden.numero).padStart(4, '0')}`,
        tipoDte: 33, // Factura electrónica
        folio: orden.numero,
        fechaEmision: new Date().toISOString().slice(0, 10),
        montoNeto: orden.montoNeto,
        montoIva: orden.montoIva,
        montoTotal: orden.montoTotal,
        categoria: 'compra_oc',
        descripcion: `Recepción automática de Orden de Compra #${orden.numero}`,
        proyectoId: orden.proyectoId || null,
      });
      console.log(`[Gastos] Gasto automático generado para OC #${orden.numero}`);
    } catch (err) {
      console.error(`[Gastos] Error al generar gasto automático: ${err.message}`);
    }
  });

  console.log('[Gastos] Suscriptores de eventos inicializados.');
};
