import 'dotenv/config';
import '../../src/infrastructure/database/models/associations.js';
import sequelize from '../../src/infrastructure/database/connection.js';
import { SequelizeAsientoRepository } from '../../src/infrastructure/repositories/SequelizeAsientoRepository.js';
import { SequelizeCuentaRepository } from '../../src/infrastructure/repositories/SequelizeCuentaRepository.js';
import { CerrarEjercicioFiscal } from '../../src/application/contabilidad/CerrarEjercicioFiscal.js';

import AsientoContableModel from '../../src/infrastructure/database/models/AsientoContableModel.js';
import CuentaContableModel from '../../src/infrastructure/database/models/CuentaContableModel.js';

async function runTest() {
  console.log('--- Iniciando Test de Integración: Cierre de Ejercicio Fiscal ---');

  const asientoRepo = new SequelizeAsientoRepository();
  const cuentaRepo = new SequelizeCuentaRepository();
  const cerrarEjercicio = new CerrarEjercicioFiscal(cuentaRepo, asientoRepo);

  let asientosCreados = [];
  const anio = 2025;

  try {
    console.log('[Setup] Asegurando existencia de cuentas...');
    
    // Cuentas necesarias
    const cuentasData = [
      { codigo: '1.1.01.001', nombre: 'Caja', tipo: 'activo', naturaleza: 'deudora' },
      { codigo: '4.1.01.001', nombre: 'Ventas', tipo: 'ingreso', naturaleza: 'acreedora' },
      { codigo: '5.2.01.001', nombre: 'Sueldos', tipo: 'gasto', naturaleza: 'deudora' },
      { codigo: '3.2.01.001', nombre: 'Utilidad del Ejercicio', tipo: 'patrimonio', naturaleza: 'acreedora' }
    ];

    const cuentas = {};
    for (const c of cuentasData) {
      const [model] = await CuentaContableModel.findOrCreate({
        where: { codigo: c.codigo },
        defaults: c
      });
      cuentas[c.codigo] = model;
    }

    console.log('[Setup] Creando asientos de prueba para el año 2025...');

    // Asiento 1: Venta (Ingreso)
    // Debe: Caja 100,000 / Haber: Ventas 100,000
    const a1 = await asientoRepo.guardar({
      concepto: 'Venta de mercaderías',
      fecha: '2025-05-15',
      periodo: '2025-05',
      estado: 'confirmado',
      tipo: 'diario',
      lineas: [
        { cuentaId: cuentas['1.1.01.001'].id, debe: 100000, haber: 0 },
        { cuentaId: cuentas['4.1.01.001'].id, debe: 0, haber: 100000 }
      ]
    });
    asientosCreados.push(a1);

    // Asiento 2: Gasto (Sueldos)
    // Debe: Sueldos 30,000 / Haber: Caja 30,000
    const a2 = await asientoRepo.guardar({
      concepto: 'Pago de sueldos',
      fecha: '2025-11-30',
      periodo: '2025-11',
      estado: 'confirmado',
      tipo: 'diario',
      lineas: [
        { cuentaId: cuentas['5.2.01.001'].id, debe: 30000, haber: 0 },
        { cuentaId: cuentas['1.1.01.001'].id, debe: 0, haber: 30000 }
      ]
    });
    asientosCreados.push(a2);

    console.log('[Ejecución] Ejecutando CerrarEjercicioFiscal para 2025...');
    const asientoCierre = await cerrarEjercicio.ejecutar({ anio });
    asientosCreados.push(asientoCierre);

    console.log(`[Verificación] Asiento de cierre creado: ${asientoCierre.numero}`);

    // 1. Verificar tipo y periodo
    if (asientoCierre.tipo !== 'cierre') throw new Error('El asiento no es de tipo "cierre"');
    if (asientoCierre.periodo !== '2025-12') throw new Error('El periodo del cierre es incorrecto');

    // 2. Verificar que las cuentas de resultado queden en cero
    console.log('[Verificación] Validando saldos post-cierre...');
    const saldos = await asientoRepo.obtenerSaldosPorCuenta({ anio });
    
    const saldoVentas = saldos.find(s => Number(s.cuentaId) === Number(cuentas['4.1.01.001'].id));
    const saldoSueldos = saldos.find(s => Number(s.cuentaId) === Number(cuentas['5.2.01.001'].id));

    const netVentas = saldoVentas ? saldoVentas.sumaHaber - saldoVentas.sumaDebe : 0;
    const netSueldos = saldoSueldos ? saldoSueldos.sumaDebe - saldoSueldos.sumaHaber : 0;

    if (netVentas !== 0) throw new Error(`La cuenta de Ventas no quedó en cero. Saldo: ${netVentas}`);
    if (netSueldos !== 0) throw new Error(`La cuenta de Sueldos no quedó en cero. Saldo: ${netSueldos}`);
    
    console.log('PASS: Cuentas de resultado saldadas.');

    // 3. Verificar la cuenta de utilidad (Patrimonio)
    const saldoUtilidad = saldos.find(s => Number(s.cuentaId) === Number(cuentas['3.2.01.001'].id));
    const netUtilidad = saldoUtilidad ? saldoUtilidad.sumaHaber - saldoUtilidad.sumaDebe : 0;

    if (netUtilidad !== 70000) {
      throw new Error(`La utilidad del ejercicio es incorrecta. Esperado: 70000, Obtenido: ${netUtilidad}`);
    }
    console.log('PASS: Utilidad del ejercicio correctamente registrada ($70,000).');

    console.log('\n--- TODOS LOS TESTS DE CIERRE FISCAL PASARON EXITOSAMENTE ---');
    process.exit(0);

  } catch (error) {
    console.error(`\n--- TEST FALLIDO: ${error.message} ---`);
    console.error(error.stack);
    process.exit(1);
  } finally {
    console.log('[Cleanup] Eliminando asientos de prueba...');
    try {
      for (const a of asientosCreados) {
        // Al eliminar el asiento se eliminan las líneas por CASCADE
        await AsientoContableModel.destroy({ where: { id: a.id } });
      }
      console.log('[Cleanup] Finalizado');
    } catch (cleanupError) {
      console.error(`[Cleanup] Error durante limpieza: ${cleanupError.message}`);
    }
  }
}

runTest();
