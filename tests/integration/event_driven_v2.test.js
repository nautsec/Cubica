import 'dotenv/config';
import '../../src/infrastructure/database/models/associations.js';
import sequelize from '../../src/infrastructure/database/connection.js';
import { SequelizeOrdenCompraRepository } from '../../src/infrastructure/repositories/SequelizeOrdenCompraRepository.js';
import { SequelizeProductoRepository } from '../../src/infrastructure/repositories/SequelizeProductoRepository.js';
import { SequelizeGastoRepository } from '../../src/infrastructure/repositories/SequelizeGastoRepository.js';
import { SequelizeProyectoRepository } from '../../src/infrastructure/repositories/SequelizeProyectoRepository.js';
import { CambiarEstadoOrdenCompra } from '../../src/application/gastos/CambiarEstadoOrdenCompra.js';
import { initializeExpenseSubscribers } from '../../src/infrastructure/events/ExpenseSubscribers.js';
import { initializeInventorySubscribers } from '../../src/infrastructure/events/InventorySubscribers.js';
import { initializeProjectSubscribers } from '../../src/infrastructure/events/ProjectSubscribers.js';

import ProveedorModel from '../../src/infrastructure/database/models/ProveedorModel.js';
import ProductoModel from '../../src/infrastructure/database/models/ProductoModel.js';
import ProyectoModel from '../../src/infrastructure/database/models/ProyectoModel.js';
import OrdenCompraModel from '../../src/infrastructure/database/models/OrdenCompraModel.js';
import GastoModel from '../../src/infrastructure/database/models/GastoModel.js';
import MovimientoStockModel from '../../src/infrastructure/database/models/MovimientoStockModel.js';

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runTest() {
  console.log('--- Iniciando Test de Integración: Flujo Event-Driven v2.0 & Atomicidad ---');
  
  // 1. Inicializar suscriptores
  initializeExpenseSubscribers();
  initializeInventorySubscribers();
  initializeProjectSubscribers();

  const ocRepo = new SequelizeOrdenCompraRepository();
  const productoRepo = new SequelizeProductoRepository();
  const gastoRepo = new SequelizeGastoRepository();
  const proyectoRepo = new SequelizeProyectoRepository();
  const cambiarEstadoOC = new CambiarEstadoOrdenCompra(ocRepo);

  let testProveedor, testProducto, testProyecto, testOC;

  try {
    // 2. Setup: Crear datos de prueba
    console.log('[Setup] Creando datos de prueba...');
    testProveedor = await ProveedorModel.create({
      rut: '76.111.222-3',
      nombre: 'Proveedor Test Integration',
      razonSocial: 'Proveedor Test S.A.',
      giro: 'Venta de insumos',
      direccion: 'Calle Test 123',
      comuna: 'Santiago'
    });

    testProducto = await ProductoModel.create({
      codigo: 'TEST-PROD-001',
      nombre: 'Producto de Prueba',
      precioCompra: 1000,
      precioVenta: 2000,
      stockActual: 10,
      stockMinimo: 5,
      unidad: 'unidad'
    });

    testProyecto = await ProyectoModel.create({
      nombre: 'Proyecto Test Integration',
      estado: 'activo',
      presupuesto: 1000000,
      costoReal: 0
    });

    // Crear una Orden de Compra en borrador
    console.log('[Setup] Creando OC en borrador...');
    const ocData = {
      proveedorId: testProveedor.id,
      estado: 'borrador',
      descripcion: 'OC de prueba para integración',
      proyectoId: testProyecto.id,
      lineas: [
        {
          descripcion: 'Item 1',
          cantidad: 5,
          precioUnitario: 1000,
          productoId: testProducto.id
        }
      ]
    };
    testOC = await ocRepo.guardar(ocData);
    console.log(`[Setup] OC #${testOC.numero} creada con ID ${testOC.id}`);

    // Pasar a enviada (transición válida)
    await cambiarEstadoOC.ejecutar(testOC.id, 'enviada');

    // 3. Ejecutar: Cambiar a 'recibida' (dispara eventos)
    console.log('[Ejecución] Cambiando OC a "recibida"...');
    await cambiarEstadoOC.ejecutar(testOC.id, 'recibida');

    // Esperar a que los suscriptores terminen
    console.log('[Ejecución] Esperando procesamiento de eventos...');
    await wait(1000);

    // 4. Verificaciones
    console.log('[Verificación] Validando resultados...');

    // A. Verificar Gasto
    const gastos = await GastoModel.findAll({ where: { folio: testOC.numero, rutProveedor: testProveedor.rut } });
    if (gastos.length === 0) throw new Error('FAIL: No se creó el gasto automático');
    console.log('PASS: Gasto automático creado correctamente');

    // B. Verificar Stock
    const productoActualizado = await ProductoModel.findByPk(testProducto.id);
    if (Number(productoActualizado.stockActual) !== 15) {
        throw new Error(`FAIL: El stock no se actualizó correctamente. Esperado: 15, Actual: ${productoActualizado.stockActual}`);
    }
    console.log('PASS: Stock de producto aumentado correctamente (10 -> 15)');

    // C. Verificar Costo de Proyecto
    const proyectoActualizado = await ProyectoModel.findByPk(testProyecto.id);
    // OC montoNeto = 5000, IVA = 950, Total = 5950
    if (Number(proyectoActualizado.costoReal) !== 5950) {
        throw new Error(`FAIL: El costo del proyecto no se actualizó. Esperado: 5950, Actual: ${proyectoActualizado.costoReal}`);
    }
    console.log('PASS: Costo real del proyecto actualizado correctamente');

    // 5. Test de Atomicidad (Transacción Manual)
    console.log('[Atomicidad] Verificando rollback de transacción...');
    const t = await sequelize.transaction();
    try {
        await ProductoModel.update(
            { stockActual: 100 },
            { where: { id: testProducto.id }, transaction: t }
        );
        
        // Forzar error
        throw new Error('Forced Error for Atomic Test');
    } catch (err) {
        if (err.message !== 'Forced Error for Atomic Test') throw err;
        await t.rollback();
        console.log('[Atomicidad] Transacción revertida correctamente');
    }

    const stockFinal = await ProductoModel.findByPk(testProducto.id);
    if (Number(stockFinal.stockActual) !== 15) {
        throw new Error(`FAIL: El stock cambió a pesar del rollback! Actual: ${stockFinal.stockActual}`);
    }
    console.log('PASS: Atomicidad verificada (el stock permaneció en 15)');

    console.log('\n--- TODOS LOS TESTS PASARON EXITOSAMENTE ---');
    process.exit(0);

  } catch (error) {
    console.error(`\n--- TEST FALLIDO: ${error.message} ---`);
    console.error(error.stack);
    process.exit(1);
  } finally {
    // Limpieza (opcional, pero recomendado para tests repetibles)
    console.log('[Cleanup] Eliminando datos de prueba...');
    try {
        if (testOC) {
            await GastoModel.destroy({ where: { folio: testOC.numero } });
            await OrdenCompraModel.destroy({ where: { id: testOC.id } });
        }
        if (testProducto) {
            await MovimientoStockModel.destroy({ where: { productoId: testProducto.id } });
            await ProductoModel.destroy({ where: { id: testProducto.id } });
        }
        if (testProyecto) await ProyectoModel.destroy({ where: { id: testProyecto.id } });
        if (testProveedor) await ProveedorModel.destroy({ where: { id: testProveedor.id } });
        console.log('[Cleanup] Finalizado');
    } catch (cleanupError) {
        console.error(`[Cleanup] Error durante limpieza: ${cleanupError.message}`);
    }
  }
}

runTest();
