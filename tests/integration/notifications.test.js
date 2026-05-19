import 'dotenv/config';
import '../../src/infrastructure/database/models/associations.js';
import sequelize from '../../src/infrastructure/database/connection.js';
import { eventBus } from '../../src/infrastructure/events/EventBus.js';
import { initializeNotificationSubscribers } from '../../src/infrastructure/events/NotificationSubscribers.js';
import { SequelizeNotificacionRepository } from '../../src/infrastructure/repositories/SequelizeNotificacionRepository.js';
import NotificacionModel from '../../src/infrastructure/database/models/NotificacionModel.js';

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runTest() {
  console.log('--- Iniciando Test de Integración: Módulo de Notificaciones ---');

  // Inicializar suscriptores
  initializeNotificationSubscribers();
  
  const repo = new SequelizeNotificacionRepository();
  const createdIds = [];

  try {
    console.log('[1] Probando emisión de evento PRODUCTO_STOCK_ACTUALIZADO...');
    
    const productoTest = {
      id: 999,
      nombre: 'Producto Test Alerta',
      stockActual: 5,
      stockMinimo: 10
    };

    // Emitir evento
    eventBus.publish('PRODUCTO_STOCK_ACTUALIZADO', productoTest);

    // Esperar a que el suscriptor procese
    console.log('Esperando procesamiento...');
    await wait(1000);

    // Verificar en la base de datos
    const recientes = await repo.listarRecientes(null, 1);
    if (recientes.length === 0) {
      throw new Error('FAIL: No se creó la notificación tras emitir el evento');
    }

    const notificacion = recientes[0];
    createdIds.push(notificacion.id);

    if (!notificacion.titulo.includes('Stock Bajo') || !notificacion.mensaje.includes(productoTest.nombre)) {
      throw new Error(`FAIL: El contenido de la notificación no es correcto. Título: ${notificacion.titulo}`);
    }
    console.log('PASS: Notificación creada correctamente vía evento');

    console.log('[2] Probando marcar como leída...');
    if (notificacion.leida) {
      throw new Error('FAIL: La notificación debería estar no leída inicialmente');
    }

    await repo.marcarComoLeida(notificacion.id);
    
    const verificada = await repo.obtenerPorId(notificacion.id);
    if (!verificada.leida) {
      throw new Error('FAIL: La notificación no se marcó como leída');
    }
    console.log('PASS: Notificación marcada como leída correctamente');

    console.log('\n--- TODOS LOS TESTS DE NOTIFICACIONES PASARON EXITOSAMENTE ---');
    process.exit(0);

  } catch (error) {
    console.error(`\n--- TEST FALLIDO: ${error.message} ---`);
    process.exit(1);
  } finally {
    console.log('[Cleanup] Limpiando datos de prueba...');
    for (const id of createdIds) {
      await NotificacionModel.destroy({ where: { id } });
    }
  }
}

runTest();
