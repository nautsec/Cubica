import { FactoPlugin } from '../../src/infrastructure/plugins/facto/FactoPlugin.js';
import { Factura } from '../../src/domain/facturacion/Factura.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

// Simple fetch mock
class MockResponse {
  constructor(data, ok = true, statusText = 'OK') {
    this.data = data;
    this.ok = ok;
    this.statusText = statusText;
  }
  async json() {
    return this.data;
  }
}

let lastFetch = null;
global.fetch = async (url, options) => {
  lastFetch = { url, options };
  
  // Auth mock
  if (url.endsWith('/auth')) {
    return new MockResponse({ access_token: 'fake-token', expires_in: 3600 });
  }
  
  // Emit mock
  if (url.endsWith('/documents') && options.method === 'POST') {
    return new MockResponse({ id: 'f-123', folio: 100, dte_type: 33 });
  }

  // Status mock
  if (url.includes('/documents?folio=100')) {
    return new MockResponse([{ id: 'f-123', status: 'accepted', sii_status: 'Aceptado por el SII' }]);
  }

  // PDF mock
  if (url.endsWith('/documents/f-123/pdf')) {
    return new MockResponse({ pdf_url: 'https://facto.cl/pdf/100' });
  }

  return new MockResponse({ error: 'Not Found' }, false, 'Not Found');
};

async function testAuthentication() {
  const plugin = new FactoPlugin({ apiKey: 'secret-key' });
  // Private method call for testing if needed, but we'll test via public methods
  const factura = new Factura({
    tipoDte: 33,
    rutReceptor: '77777777',
    dvReceptor: '7',
    items: [{ descripcion: 'Test', cantidad: 1, precioUnitario: 1000 }]
  });

  const result = await plugin.emitirDTE(factura);
  assert(result.success === true, 'Should successfully emit DTE');
  assert(lastFetch.options.headers.Authorization === 'Bearer fake-token', 'Should include auth token');
}

async function testEmitirDTE() {
  const plugin = new FactoPlugin({ apiKey: 'secret-key' });
  const factura = new Factura({
    tipoDte: 33,
    rutReceptor: '77777777',
    dvReceptor: '7',
    fechaEmision: '2024-05-20',
    items: [{ descripcion: 'Laptop', cantidad: 1, precioUnitario: 1500000 }]
  });

  const result = await plugin.emitirDTE(factura);
  assert(result.folio === 100, 'Should return the correct folio');
  
  const body = JSON.parse(lastFetch.options.body);
  assert(body.header.dte_type === 33, 'Should send correct DTE type');
  assert(body.header.receiver_id === '77777777-7', 'Should format receiver_id correctly');
  assert(body.items[0].name === 'Laptop', 'Should map item description to name');
}

async function testConsultarEstado() {
  const plugin = new FactoPlugin({ apiKey: 'secret-key' });
  const result = await plugin.consultarEstado(100, 33);
  
  assert(result.status === 'accepted', 'Should return correct status');
  assert(result.raw.id === 'f-123', 'Should include raw data');
}

async function testObtenerPdf() {
  const plugin = new FactoPlugin({ apiKey: 'secret-key' });
  const pdfUrl = await plugin.obtenerPdf(100, 33);
  
  assert(pdfUrl === 'https://facto.cl/pdf/100', 'Should return the PDF URL');
}

async function runTests() {
  console.log('Running FactoPlugin Unit Tests...');
  const tests = [
    testAuthentication,
    testEmitirDTE,
    testConsultarEstado,
    testObtenerPdf
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      await test();
      console.log(`✅ ${test.name} passed`);
      passed++;
    } catch (error) {
      console.error(`❌ ${test.name} failed: ${error.message}`);
      console.error(error.stack);
      failed++;
    }
  }

  console.log(`\nTests results: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error('Unexpected error running tests:', err);
  process.exit(1);
});
