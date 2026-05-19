import { eventBus } from './EventBus.js';
import { ActualizarCostoProyecto } from '../../application/proyectos/ActualizarCostoProyecto.js';
import { SequelizeProyectoRepository } from '../repositories/SequelizeProyectoRepository.js';

/**
 * Suscriptores del módulo de Proyectos.
 */
export const initializeProjectSubscribers = () => {
  const proyectoRepo = new SequelizeProyectoRepository();
  const actualizarCosto = new ActualizarCostoProyecto(proyectoRepo);

  // Al registrar un gasto vinculado a un proyecto, actualizar el costo real
  eventBus.subscribe('GASTO_REGISTRADO', async (gasto) => {
    if (gasto.proyectoId) {
      console.log(`[Proyectos] Detectado gasto vinculado a Proyecto ${gasto.proyectoId}. Actualizando costo...`);
      try {
        await actualizarCosto.ejecutar(gasto.proyectoId, gasto.montoTotal);
      } catch (err) {
        console.error(`[Proyectos] Error al actualizar costo del proyecto: ${err.message}`);
      }
    }
  });

  console.log('[Proyectos] Suscriptores de eventos inicializados.');
};
