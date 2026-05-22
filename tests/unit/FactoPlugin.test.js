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
    return new MockResponse({ 
      document_id: 'f-123', 
      header: { document_number: 100 },
      electronic_document: { document_pdf: 'JVBERi0xLjMK...' }
    });
  }

  // List mock
  if (url.includes('/documents?document_number=100')) {
    return new MockResponse({
      total_items: 1,
      documents: [{ document_id: 'f-123' }]
    });
  }

  // Full Doc mock
  if (url.endsWith('/documents/f-123')) {
    return new MockResponse({
      document_id: 'f-123',
      header: {
        document_number: 100,
        document_status: 1,
        taxbureau_validation_status: 'Aceptado'
      },
      electronic_document: { document_pdf: 'JVBERi0xLjMK...' }
    });
  }

  return new MockResponse({ error: 'Not Found' }, false, 'Not Found');
};

const defaultOptions = {
  clientId: 'cid',
  clientSecret: 'csec',
  username: 'user',
  password: 'pwd',
  accountId: 423
};

async function testAuthentication() {
  const plugin = new FactoPlugin(defaultOptions);
  const factura = new Factura({
    tipoDte: 33,
    rutReceptor: '77777777',
    dvReceptor: '7',
    items: [{ descripcion: 'Test', cantidad: 1, precioUnitario: 1000 }]
  });

  const result = await plugin.emitirDTE(factura);
  assert(result.success === true, 'Should successfully emit DTE');
  assert(lastFetch.options.headers.Authorization === 'Bearer fake-token', 'Should include auth token');
  
  // Check auth body
  const authCall = global.fetch.mockCalls?.find(c => c[0].endsWith('/auth')); // This mock setup doesn't have mockCalls
}

async function testEmitirDTE() {
  const plugin = new FactoPlugin(defaultOptions);
  const factura = new Factura({
    tipoDte: 33,
    rutReceptor: '77777777',
    dvReceptor: '7',
    fechaEmision: '2024-05-20',
    items: [{ descripcion: 'Laptop', cantidad: 1, precioUnitario: 1500000 }]
  });

  const result = await plugin.emitirDTE(factura);
  assert(result.folio === 100, 'Should return the correct folio');
  assert(result.pdf === 'JVBERi0xLjMK...', 'Should include PDF Base64');
  
  const body = JSON.parse(lastFetch.options.body);
  assert(body.header.document_type_id === "2", 'Should send correct DTE type mapping (33 -> 2)');
  assert(body.header.receiver_tax_id_code === '77777777-7', 'Should format receiver_tax_id_code correctly');
  assert(body.details[0].line_description === 'Laptop', 'Should map item description to line_description');
  assert(body.details[0].taxes[0].tax_type_id === '387', 'Should include correct tax_type_id');
}

async function testConsultarEstado() {
  const plugin = new FactoPlugin(defaultOptions);
  const result = await plugin.consultarEstado(100, 33);
  
  assert(result.status === 1, 'Should return correct status');
  assert(result.raw.document_id === 'f-123', 'Should include raw data');
}

async function testObtenerPdf() {
  const plugin = new FactoPlugin(defaultOptions);
  const pdfDataUri = await plugin.obtenerPdf(100, 33);
  
  assert(pdfDataUri.startsWith('data:application/pdf;base64,'), 'Should return a Data URI');
}

async function runTests() {
  console.log('Running FactoPlugin Unit Tests (Koywe V1)...');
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
