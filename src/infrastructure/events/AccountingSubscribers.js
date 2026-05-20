import { eventBus } from './EventBus.js';
import { CrearAsiento } from '../../application/contabilidad/CrearAsiento.js';
import { SequelizeCuentaRepository } from '../repositories/SequelizeCuentaRepository.js';
import { SequelizeAsientoRepository } from '../repositories/SequelizeAsientoRepository.js';

// Códigos del Plan de Cuentas SII Chile usados en el asiento de pago (Ventas)
const CODIGO_CAJA_BANCOS = '1-01-001';
const CODIGO_VENTAS_NETAS = '4-01';
const CODIGO_IVA_DEBITO = '2-01-002';

// Códigos para Compras/Gastos
const CODIGO_IVA_CREDITO = '1-01-005';
const CODIGO_GASTOS_GENERALES = '5-01';

// Códigos para RRHH
const CODIGO_GASTO_REMUNERACIONES = '5-02-01-001';
const CODIGO_SUELDOS_POR_PAGAR = '2-01-03-001';
const CODIGO_PREVISION_POR_PAGAR = '2-01-03-003';
const CODIGO_IMPUESTO_TRABAJADORES = '2-01-02-004';

/**
 * Suscriptores del módulo de Contabilidad.
 * Escuchan eventos de otros módulos para automatizar registros contables.
 */
export const initializeAccountingSubscribers = () => {
  const cuentaRepo = new SequelizeCuentaRepository();
  const asientoRepo = new SequelizeAsientoRepository();
  const crearAsiento = new CrearAsiento(asientoRepo, cuentaRepo);

  // 1. Escuchar cuando una factura de venta es pagada
  eventBus.subscribe('FACTURA_PAGADA', async (factura) => {
    console.log(`[Contabilidad] Generando asiento por factura #${factura.numero}`);
    try {
      const [cuentaCaja, cuentaVentas, cuentaIva] = await Promise.all([
        cuentaRepo.buscarPorCodigo(CODIGO_CAJA_BANCOS),
        cuentaRepo.buscarPorCodigo(CODIGO_VENTAS_NETAS),
        cuentaRepo.buscarPorCodigo(CODIGO_IVA_DEBITO),
      ]);
      if (!cuentaCaja || !cuentaVentas || !cuentaIva) {
        console.error(`[Contabilidad] ❌ Error: Cuentas contables no configuradas para facturación`);
        return;
      }
      
      const neto = Math.round(factura.calcularSubtotal());
      const total = Math.round(factura.calcularTotal(0.19));
      const iva = total - neto;
      
      const hoy = new Date();
      await crearAsiento.ejecutar({
        fecha: hoy.toISOString().slice(0, 10),
        concepto: `Pago factura ${factura.numero} (Automático)`,
        periodo: hoy.toISOString().slice(0, 7),
        facturaId: factura.id,
        lineas: [
          { cuentaId: cuentaCaja.id, debe: total, haber: 0 },
          { cuentaId: cuentaVentas.id, debe: 0, haber: neto },
          { cuentaId: cuentaIva.id, debe: 0, haber: iva },
        ],
        confirmar: true,
      });
    } catch (err) { console.error(`[Contabilidad] ❌ Error en suscriptor FACTURA_PAGADA: ${err.message}`); }
  });

  // 1.b Escuchar cuando una boleta es emitida
  eventBus.subscribe('BOLETA_EMITIDA', async (boleta) => {
    console.log(`[Contabilidad] Generando asiento por boleta #${boleta.numero}`);
    try {
      const [cuentaCaja, cuentaVentas, cuentaIva] = await Promise.all([
        cuentaRepo.buscarPorCodigo(CODIGO_CAJA_BANCOS),
        cuentaRepo.buscarPorCodigo(CODIGO_VENTAS_NETAS),
        cuentaRepo.buscarPorCodigo(CODIGO_IVA_DEBITO),
      ]);
      if (!cuentaCaja || !cuentaVentas || !cuentaIva) return;
      
      const total = Math.round(boleta.calcularTotal());
      const iva = Math.round(boleta.calcularIva());
      const neto = total - iva;
      
      const hoy = new Date();
      await crearAsiento.ejecutar({
        fecha: hoy.toISOString().slice(0, 10),
        concepto: `Venta boleta ${boleta.numero} (Automático)`,
        periodo: hoy.toISOString().slice(0, 7),
        facturaId: boleta.id, 
        lineas: [
          { cuentaId: cuentaCaja.id, debe: total, haber: 0 },
          { cuentaId: cuentaVentas.id, debe: 0, haber: neto },
          { cuentaId: cuentaIva.id, debe: 0, haber: iva },
        ],
        confirmar: true,
      });
    } catch (err) { console.error(`[Contabilidad] ❌ Error en suscriptor BOLETA_EMITIDA: ${err.message}`); }
  });

  // 1.c Escuchar cuando una factura o boleta es ANULADA
  eventBus.subscribe('FACTURA_ANULADA', async (doc) => {
    console.log(`[Contabilidad] Generando asiento de REVERSIÓN por anulación de documento #${doc.numero}`);
    try {
      const [cuentaCaja, cuentaVentas, cuentaIva] = await Promise.all([
        cuentaRepo.buscarPorCodigo(CODIGO_CAJA_BANCOS),
        cuentaRepo.buscarPorCodigo(CODIGO_VENTAS_NETAS),
        cuentaRepo.buscarPorCodigo(CODIGO_IVA_DEBITO),
      ]);
      if (!cuentaCaja || !cuentaVentas || !cuentaIva) return;
      
      const total = Math.round(doc.calcularTotal?.(0.19) || doc.calcularTotal());
      const iva = Math.round(doc.calcularIva?.(0.19) || doc.calcularIva());
      const neto = total - iva;
      
      const hoy = new Date();
      await crearAsiento.ejecutar({
        fecha: hoy.toISOString().slice(0, 10),
        concepto: `REVERSIÓN: Anulación documento ${doc.numero}`,
        periodo: hoy.toISOString().slice(0, 7),
        facturaId: doc.id,
        lineas: [
          { cuentaId: cuentaCaja.id, debe: 0, haber: total },
          { cuentaId: cuentaVentas.id, debe: neto, haber: 0 },
          { cuentaId: cuentaIva.id, debe: iva, haber: 0 },
        ],
        confirmar: true,
      });
    } catch (err) { console.error(`[Contabilidad] ❌ Error en suscriptor FACTURA_ANULADA: ${err.message}`); }
  });

  // 2. Escuchar cuando se registra un gasto
  eventBus.subscribe('GASTO_REGISTRADO', async (gasto) => {
    console.log(`[Contabilidad] Generando asiento por gasto #${gasto.folio}`);
    try {
      const [cuentaGasto, cuentaCaja, cuentaIva] = await Promise.all([
        gasto.cuentaContableId ? cuentaRepo.buscarPorId(gasto.cuentaContableId) : cuentaRepo.buscarPorCodigo(CODIGO_GASTOS_GENERALES),
        cuentaRepo.buscarPorCodigo(CODIGO_CAJA_BANCOS),
        cuentaRepo.buscarPorCodigo(CODIGO_IVA_CREDITO),
      ]);
      if (!cuentaGasto || !cuentaCaja || !cuentaIva) return;

      const neto = Math.round(gasto.montoNeto);
      const total = Math.round(gasto.montoTotal);
      const iva = total - neto;

      await crearAsiento.ejecutar({
        fecha: gasto.fechaEmision,
        concepto: `Gasto #${gasto.folio} — ${gasto.nombreProveedor} (Automático)`,
        periodo: gasto.fechaEmision.slice(0, 7),
        gastoId: gasto.id,
        lineas: [
          { cuentaId: cuentaGasto.id, debe: neto, haber: 0 },
          { cuentaId: cuentaIva.id, debe: iva, haber: 0 },
          { cuentaId: cuentaCaja.id, debe: 0, haber: total },
        ],
        confirmar: true,
      });
    } catch (err) { console.error(`[Contabilidad] ❌ Error en suscriptor GASTO_REGISTRADO: ${err.message}`); }
  });

  // 3. Centralización de Remuneraciones (Devengo)
  eventBus.subscribe('LIQUIDACION_GENERADA', async (liq) => {
    console.log(`[Contabilidad] Centralizando liquidación empleado ID ${liq.empleadoId}`);
    try {
      const [cuentaGasto, cuentaSueldos, cuentaPrevision, cuentaImpuesto] = await Promise.all([
        cuentaRepo.buscarPorCodigo(CODIGO_GASTO_REMUNERACIONES),
        cuentaRepo.buscarPorCodigo(CODIGO_SUELDOS_POR_PAGAR),
        cuentaRepo.buscarPorCodigo(CODIGO_PREVISION_POR_PAGAR),
        cuentaRepo.buscarPorCodigo(CODIGO_IMPUESTO_TRABAJADORES),
      ]);

      if (!cuentaGasto || !cuentaSueldos || !cuentaPrevision || !cuentaImpuesto) return;

      const montoPrevision = Math.round(liq.montoAfp + liq.montoSalud + (liq.otrosDescuentos || 0));
      const hoy = new Date().toISOString().slice(0, 10);

      await crearAsiento.ejecutar({
        fecha: hoy,
        concepto: `Centralización Remuneraciones - ${liq.periodo} - Empleado ID ${liq.empleadoId}`,
        periodo: liq.periodo.slice(0, 4) + '-' + liq.periodo.slice(4, 6),
        lineas: [
          { cuentaId: cuentaGasto.id, debe: Math.round(liq.totalHaberes), haber: 0 },
          { cuentaId: cuentaSueldos.id, debe: 0, haber: Math.round(liq.montoLiquido) },
          { cuentaId: cuentaPrevision.id, debe: 0, haber: montoPrevision },
          { cuentaId: cuentaImpuesto.id, debe: 0, haber: Math.round(liq.montoImpuesto) },
        ],
        confirmar: true,
      });
    } catch (err) { console.error(`[Contabilidad] Error en centralización RRHH: ${err.message}`); }
  });

  // 4. Pago de Remuneraciones (Egreso)
  eventBus.subscribe('LIQUIDACION_PAGADA', async (liq) => {
    console.log(`[Contabilidad] Generando asiento por pago liquidación empleado ID ${liq.empleadoId}`);
    try {
      const [cuentaSueldos, cuentaCaja] = await Promise.all([
        cuentaRepo.buscarPorCodigo(CODIGO_SUELDOS_POR_PAGAR),
        cuentaRepo.buscarPorCodigo(CODIGO_CAJA_BANCOS),
      ]);

      if (!cuentaSueldos || !cuentaCaja) return;

      const fecha = liq.fechaPago || new Date().toISOString().slice(0, 10);
      const montoLiquido = Math.round(liq.montoLiquido);

      await crearAsiento.ejecutar({
        fecha,
        concepto: `Pago Sueldo Líquido - ${liq.periodo} - Empleado ID ${liq.empleadoId}`,
        periodo: liq.periodo.slice(0, 4) + '-' + liq.periodo.slice(4, 6),
        lineas: [
          { cuentaId: cuentaSueldos.id, debe: montoLiquido, haber: 0 },
          { cuentaId: cuentaCaja.id, debe: 0, haber: montoLiquido },
        ],
        confirmar: true,
      });
    } catch (err) { console.error(`[Contabilidad] Error en pago RRHH: ${err.message}`); }
  });

  console.log('[Contabilidad] Suscriptores de eventos inicializados.');
};
