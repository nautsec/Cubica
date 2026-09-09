import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { OpenFacturaPlugin } from '../../src/infrastructure/plugins/openfactura/OpenFacturaPlugin.js';
import { Factura } from '../../src/domain/facturacion/Factura.js';

// Simple fetch mock
class MockResponse {
  constructor(data, ok = true, status = 200, statusText = 'OK') {
    this.data = data;
    this.ok = ok;
    this.status = status;
    this.statusText = statusText;
  }
  async json() {
    return this.data;
  }
  async text() {
    return typeof this.data === 'string' ? this.data : JSON.stringify(this.data);
  }
}

describe('OpenFacturaPlugin Unit Tests', () => {
  let lastFetch = null;

  beforeEach(() => {
    lastFetch = null;
    global.fetch = async (url, options = {}) => {
      lastFetch = { url, options };

      // Emit mock
      if (url.includes('/dte/document') && options.method === 'POST') {
        return new MockResponse({
          TOKEN: 'token-openfactura-123',
          FOLIO: 501,
          PDF: 'https://openfactura.haulmer.com/pdf/501',
          XML: '<xml>DTE</xml>',
        });
      }

      // Status mock
      if (url.includes('/dte/status/token-openfactura-123')) {
        return new MockResponse({
          STATUS: 'OK',
          SII_STATUS: 'ACEPTADO',
          GLOSA: 'DTE Aceptado por el SII',
        });
      }

      // PDF mock
      if (url.includes('/dte/pdf/token-openfactura-123')) {
        return new MockResponse({
          PDF: 'https://openfactura.haulmer.com/pdf/501',
        });
      }

      // RCV mock
      if (url.includes('/sii/rcv/purchases') && options.method === 'POST') {
        return new MockResponse([
          {
            RUTEmisor: '76123456-7',
            RznSocEmis: 'Proveedor SpA',
            TipoDTE: 33,
            Folio: 999,
            MntNeto: 100000,
            MntIVA: 19000,
            MntTotal: 119000,
          },
        ]);
      }

      return new MockResponse({ error: 'Not Found' }, false, 404, 'Not Found');
    };
  });

  it('debe configurar correctamente el ambiente sandbox y production', () => {
    const devPlugin = new OpenFacturaPlugin({ apiKey: 'dev-key', environment: 'sandbox' });
    assert.equal(devPlugin.getBaseUrl(), 'https://dev-api.haulmer.com/v2/');
    assert.equal(devPlugin.getNombre(), 'openfactura');

    const prodPlugin = new OpenFacturaPlugin({ apiKey: 'prod-key', environment: 'production' });
    assert.equal(prodPlugin.getBaseUrl(), 'https://api.haulmer.com/v2/');
  });

  it('debe emitir una Factura Electrónica (tipo 33) y mapear payload OpenFactura', async () => {
    const plugin = new OpenFacturaPlugin({ apiKey: 'test-key', environment: 'sandbox' });

    const factura = new Factura({
      tipoDte: 33,
      rutReceptor: '77777777',
      dvReceptor: '7',
      clienteNombre: 'Cliente Prueba SpA',
      fechaEmision: '2026-09-09',
      fechaVencimiento: '2026-10-09',
      items: [
        { descripcion: 'Servicio de Consultoría', cantidad: 1, precioUnitario: 100000 },
      ],
    });

    const empresa = {
      rut: '76.192.083-9',
      nombre: 'Cúbica ERP SpA',
      giro: 'Servicios de TI',
      direccion: 'Av Providencia 123',
      comuna: 'Providencia',
      ciudad: 'Santiago',
      acteco: 620200,
    };

    const resultado = await plugin.emitirDTE(factura, empresa);

    assert.equal(resultado.success, true);
    assert.equal(resultado.folio, 501);
    assert.equal(resultado.token, 'token-openfactura-123');
    assert.equal(resultado.pdfUrl, 'https://openfactura.haulmer.com/pdf/501');

    // Verificar headers
    assert.equal(lastFetch.options.headers['ApiKey'], 'test-key');

    // Verificar cuerpo JSON enviado a OpenFactura
    const payload = JSON.parse(lastFetch.options.body);
    assert.equal(payload.dte.Encabezado.IdDoc.TipoDTE, 33);
    assert.equal(payload.dte.Encabezado.Emisor.RUTEmisor, '76192083-9');
    assert.equal(payload.dte.Encabezado.Receptor.RUTRecep, '77777777-7');
    assert.equal(payload.dte.Encabezado.Totales.MntNeto, 100000);
    assert.equal(payload.dte.Encabezado.Totales.IVA, 19000);
    assert.equal(payload.dte.Encabezado.Totales.MntTotal, 119000);
    assert.equal(payload.dte.Detalle[0].NmbItem, 'Servicio de Consultoría');
    assert.equal(payload.dte.Detalle[0].PrcItem, 100000);
  });

  it('debe consultar el estado de un DTE por token', async () => {
    const plugin = new OpenFacturaPlugin({ apiKey: 'test-key', environment: 'sandbox' });
    const estado = await plugin.consultarEstado('token-openfactura-123', 33);

    assert.equal(estado.success, true);
    assert.equal(estado.status, 'OK');
    assert.equal(estado.sii_status, 'ACEPTADO');
  });

  it('debe obtener el PDF de un DTE por token', async () => {
    const plugin = new OpenFacturaPlugin({ apiKey: 'test-key', environment: 'sandbox' });
    const pdfUrl = await plugin.obtenerPdf('token-openfactura-123', 33);

    assert.equal(pdfUrl, 'https://openfactura.haulmer.com/pdf/501');
  });

  it('debe ser cargado correctamente por PluginRegistry', async () => {
    const { default: PluginRegistry } = await import('../../src/infrastructure/plugins/PluginRegistry.js');

    const fakeConfigRepo = {
      obtener: async () => [
        { clave: 'billing_plugin_active', valor: 'openfactura' },
        { clave: 'billing_plugin_config', valor: JSON.stringify({ apiKey: 'reg-key', environment: 'production' }) },
      ],
    };

    const plugin = await PluginRegistry.getPlugin(fakeConfigRepo);
    assert.ok(plugin);
    assert.equal(plugin.getNombre(), 'openfactura');
    assert.equal(plugin.getBaseUrl(), 'https://api.haulmer.com/v2/');
  });
});
