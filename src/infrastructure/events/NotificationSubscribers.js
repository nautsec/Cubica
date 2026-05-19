import { eventBus } from './EventBus.js';
import { SequelizeNotificacionRepository } from '../repositories/SequelizeNotificacionRepository.js';
import { Notificacion } from '../../domain/admin/Notificacion.js';

/**
 * Suscriptores para eventos del sistema que generan notificaciones.
 */
export const initializeNotificationSubscribers = () => {
  const notificacionRepo = new SequelizeNotificacionRepository();

  // Evento: Factura Pagada
  eventBus.subscribe('FACTURA_PAGADA', async (factura) => {
    try {
      const notificacion = new Notificacion({
        titulo: 'Factura Pagada',
        mensaje: `La factura ${factura.numero} ha sido pagada.`,
        tipo: 'info',
        vinculo: `/facturacion/${factura.id}`
      });
      await notificacionRepo.guardar(notificacion);
      console.log(`[Notificaciones] Notificación creada para factura pagada: ${factura.numero}`);
    } catch (err) {
      console.error(`[Notificaciones] Error creando notificación para FACTURA_PAGADA: ${err.message}`);
    }
  });

  // Evento: Orden de Compra Recibida
  eventBus.subscribe('ORDEN_COMPRA_RECIBIDA', async (orden) => {
    try {
      const notificacion = new Notificacion({
        titulo: 'OC Recibida',
        mensaje: `La Orden de Compra ${orden.numero} ha sido recepcionada.`,
        tipo: 'success',
        vinculo: `/gastos/ordenes-compra/${orden.id}`
      });
      await notificacionRepo.guardar(notificacion);
      console.log(`[Notificaciones] Notificación creada para OC recibida: ${orden.numero}`);
    } catch (err) {
      console.error(`[Notificaciones] Error creando notificación para ORDEN_COMPRA_RECIBIDA: ${err.message}`);
    }
  });

  // Evento: Stock Actualizado (Alerta de Stock Bajo)
  eventBus.subscribe('PRODUCTO_STOCK_ACTUALIZADO', async (producto) => {
    if (producto.stockActual <= (producto.stockMinimo || 0)) {
      try {
        const notificacion = new Notificacion({
          titulo: 'Stock Bajo',
          mensaje: `El producto ${producto.nombre} tiene stock bajo (${producto.stockActual}).`,
          tipo: 'warning',
          vinculo: '/inventario'
        });
        await notificacionRepo.guardar(notificacion);
        console.log(`[Notificaciones] Alerta de stock bajo creada para: ${producto.nombre}`);
      } catch (err) {
        console.error(`[Notificaciones] Error creando notificación para PRODUCTO_STOCK_ACTUALIZADO: ${err.message}`);
      }
    }
  });
};
