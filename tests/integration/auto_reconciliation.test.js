import 'dotenv/config';
import '../../src/infrastructure/database/models/associations.js';
import sequelize from '../../src/infrastructure/database/connection.js';
import { SequelizeFacturaRepository } from '../../src/infrastructure/repositories/SequelizeFacturaRepository.js';
import { SequelizeMovimientoBancarioRepository } from '../../src/infrastructure/repositories/SequelizeMovimientoBancarioRepository.js';
import { SequelizeGastoRepository } from '../../src/infrastructure/repositories/SequelizeGastoRepository.js';
import { AutoConciliarMovimientos } from '../../src/application/banco/AutoConciliarMovimientos.js';

import FacturaModel from '../../src/infrastructure/database/models/FacturaModel.js';
import MovimientoBancarioModel from '../../src/infrastructure/database/models/MovimientoBancarioModel.js';
import ConfiguracionModel from '../../src/infrastructure/database/models/ConfiguracionModel.js';

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runTest() {
  console.log('--- Iniciando Test de Integración: Auto-Conciliación Bancaria ---');

  const facturaRepo = new SequelizeFacturaRepository();
  const movRepo = new SequelizeMovimientoBancarioRepository();
  const gastoRepo = new SequelizeGastoRepository();
  const autoConciliar = new AutoConciliarMovimientos(movRepo, facturaRepo, gastoRepo);

  let facturasCreadas = [];
  let movimientosCreados = [];

  try {
    // 1. Setup: Asegurar que existan correlativos en Configuracion
    await ConfiguracionModel.findOrCreate({ where: { clave: 'factura_prefijo' }, defaults: { valor: 'F' } });
    await ConfiguracionModel.findOrCreate({ where: { clave: 'factura_siguiente_numero' }, defaults: { valor: '100' } });

    console.log('[Setup] Creando datos de prueba...');

    // Test Case 1: Auto-RUT
    console.log('Case 1: Auto-RUT...');
    const f1 = await facturaRepo.guardar({
      clienteNombre: 'Cliente RUT Test',
      rutReceptor: '12345678',
      dvReceptor: '9',
      items: [{ descripcion: 'Item 1', cantidad: 1, precioUnitario: 10000 }], // Total con IVA: 11900
      fechaVencimiento: '2026-12-31',
      estado: 'pendiente'
    });
    facturasCreadas.push(f1);

    const m1 = await MovimientoBancarioModel.create({
      fecha: '2026-05-19',
      descripcion: 'PAGO FACTURA 12345678-9',
      abono: 11900,
      tipo: 'abono',
      conciliado: false,
      origen: 'test'
    });
    movimientosCreados.push(m1);

    // Test Case 2: Auto-Name
    console.log('Case 2: Auto-Name...');
    const f2 = await facturaRepo.guardar({
      clienteNombre: 'Empresa de Prueba SpA',
      rutReceptor: '87654321',
      dvReceptor: '0',
      items: [{ descripcion: 'Item 2', cantidad: 1, precioUnitario: 20000 }], // Total con IVA: 23800
      fechaVencimiento: '2026-12-31',
      estado: 'pendiente'
    });
    facturasCreadas.push(f2);

    const m2 = await MovimientoBancarioModel.create({
      fecha: '2026-05-19',
      descripcion: 'TRANSFERENCIA DE EMPRESA DE PRUEBA SPA',
      abono: 23800,
      tipo: 'abono',
      conciliado: false,
      origen: 'test'
    });
    movimientosCreados.push(m2);

    // Test Case 3: Ambiguity
    console.log('Case 3: Ambiguity...');
    const f3a = await facturaRepo.guardar({
      clienteNombre: 'Cliente A',
      rutReceptor: '11111111',
      dvReceptor: '1',
      items: [{ descripcion: 'Item 3a', cantidad: 1, precioUnitario: 50000 }], // Total con IVA: 59500
      fechaVencimiento: '2026-12-31',
      estado: 'pendiente'
    });
    facturasCreadas.push(f3a);

    const f3b = await facturaRepo.guardar({
      clienteNombre: 'Cliente B',
      rutReceptor: '22222222',
      dvReceptor: '2',
      items: [{ descripcion: 'Item 3b', cantidad: 1, precioUnitario: 50000 }], // Total con IVA: 59500
      fechaVencimiento: '2026-12-31',
      estado: 'pendiente'
    });
    facturasCreadas.push(f3b);

    const m3 = await MovimientoBancarioModel.create({
      fecha: '2026-05-19',
      descripcion: 'TRANSFERencia sIN DATOS',
      abono: 59500,
      tipo: 'abono',
      conciliado: false,
      origen: 'test'
    });
    movimientosCreados.push(m3);

    // 2. Ejecutar Auto-Conciliación
    console.log('[Ejecución] Ejecutando autoConciliar.ejecutar()...');
    const resultados = await autoConciliar.ejecutar();
    console.log('Resultados:', resultados);

    // 3. Verificaciones
    console.log('[Verificación] Validando resultados...');

    // V1: Auto-RUT
    const m1v = await MovimientoBancarioModel.findByPk(m1.id);
    if (!m1v.conciliado || m1v.metodoConciliacion !== 'auto_rut' || m1v.facturaId !== f1.id) {
      throw new Error(`FAIL Case 1: Movimiento 1 no se concilió correctamente por RUT. Status: ${m1v.conciliado}, Método: ${m1v.metodoConciliacion}`);
    }
    console.log('PASS: Case 1 (Auto-RUT)');

    // V2: Auto-Name
    const m2v = await MovimientoBancarioModel.findByPk(m2.id);
    if (!m2v.conciliado || m2v.metodoConciliacion !== 'auto_nombre' || m2v.facturaId !== f2.id) {
      throw new Error(`FAIL Case 2: Movimiento 2 no se concilió correctamente por Nombre. Status: ${m2v.conciliado}, Método: ${m2v.metodoConciliacion}`);
    }
    console.log('PASS: Case 2 (Auto-Name)');

    // V3: Ambiguity
    const m3v = await MovimientoBancarioModel.findByPk(m3.id);
    if (m3v.conciliado) {
      throw new Error('FAIL Case 3: Movimiento 3 se concilió a pesar de ser ambiguo');
    }
    console.log('PASS: Case 3 (Ambiguity - permaneció pendiente)');

    console.log('\n--- TODOS LOS TESTS DE AUTO-CONCILIACIÓN PASARON EXITOSAMENTE ---');
    process.exit(0);

  } catch (error) {
    console.error(`\n--- TEST FALLIDO: ${error.message} ---`);
    console.error(error.stack);
    process.exit(1);
  } finally {
    console.log('[Cleanup] Eliminando datos de prueba...');
    try {
      for (const m of movimientosCreados) {
        await MovimientoBancarioModel.destroy({ where: { id: m.id } });
      }
      for (const f of facturasCreadas) {
        await FacturaModel.destroy({ where: { id: f.id } });
      }
      console.log('[Cleanup] Finalizado');
    } catch (cleanupError) {
      console.error(`[Cleanup] Error durante limpieza: ${cleanupError.message}`);
    }
  }
}

runTest();
