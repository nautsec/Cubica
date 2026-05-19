import { DteValidator } from '../../src/infrastructure/services/DteValidator.js';
import { Empresa } from '../../src/domain/admin/Empresa.js';
import { Factura } from '../../src/domain/facturacion/Factura.js';
import { Boleta } from '../../src/domain/boletas/Boleta.js';
import { DteValidationError } from '../../src/domain/facturacion/errors/DteValidationError.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function testValidFactura() {
  const empresa = new Empresa({
    nombre: 'Mi Empresa S.A.',
    rut: '76.123.456-0',
    giro: 'Venta de software',
    direccion: 'Alameda 123',
    comuna: 'Santiago',
    ciudad: 'Santiago',
    email: 'contacto@miempresa.cl'
  });

  const factura = new Factura({
    tipoDte: 33,
    rutReceptor: '77777777',
    dvReceptor: '7',
    items: [
      { cantidad: 2, precioUnitario: 500 }
    ]
  });

  const result = DteValidator.validar(factura, empresa);
  assert(result === true, 'Factura should be valid');
}

async function testInvalidIssuerRut() {
  const empresa = new Empresa({
    nombre: 'Mi Empresa S.A.',
    rut: '76.123.456-1', // Invalid DV (should be 0)
    giro: 'Venta de software',
    direccion: 'Alameda 123',
    comuna: 'Santiago',
    ciudad: 'Santiago',
    email: 'contacto@miempresa.cl'
  });

  const factura = new Factura({
    tipoDte: 33,
    rutReceptor: '77777777',
    dvReceptor: '7',
    items: [{ cantidad: 1, precioUnitario: 1000 }]
  });

  try {
    DteValidator.validar(factura, empresa);
    assert(false, 'Should have thrown DteValidationError for invalid issuer RUT');
  } catch (e) {
    assert(e instanceof DteValidationError, 'Error should be DteValidationError');
    assert(e.errores.some(err => err.includes('Emisor: El RUT no es válido')), 'Error message should contain issuer RUT error');
  }
}

async function testInvalidReceiverRut() {
  const empresa = new Empresa({
    nombre: 'Mi Empresa S.A.',
    rut: '76.123.456-0',
    giro: 'Venta de software',
    direccion: 'Alameda 123',
    comuna: 'Santiago',
    ciudad: 'Santiago',
    email: 'contacto@miempresa.cl'
  });

  const factura = new Factura({
    tipoDte: 33,
    rutReceptor: '77777777',
    dvReceptor: '1', // Invalid DV (should be 7)
    items: [{ cantidad: 1, precioUnitario: 1000 }]
  });

  try {
    DteValidator.validar(factura, empresa);
    assert(false, 'Should have thrown DteValidationError for invalid receiver RUT');
  } catch (e) {
    assert(e instanceof DteValidationError, 'Error should be DteValidationError');
    assert(e.errores.some(err => err.includes('Receptor: El RUT no es válido')), 'Error message should contain receiver RUT error');
  }
}

async function testMissingGiro() {
  const empresa = new Empresa({
    nombre: 'Mi Empresa S.A.',
    rut: '76.123.456-0',
    giro: '', // Missing giro
    direccion: 'Alameda 123',
    comuna: 'Santiago',
    ciudad: 'Santiago',
    email: 'contacto@miempresa.cl'
  });

  const factura = new Factura({
    tipoDte: 33,
    rutReceptor: '77777777',
    dvReceptor: '7',
    items: [{ cantidad: 1, precioUnitario: 1000 }]
  });

  try {
    DteValidator.validar(factura, empresa);
    assert(false, 'Should have thrown DteValidationError for missing giro');
  } catch (e) {
    assert(e instanceof DteValidationError, 'Error should be DteValidationError');
    assert(e.errores.some(err => err.includes('Emisor: El giro es obligatorio')), 'Error message should contain missing giro error');
  }
}

async function testMathMismatch() {
  const empresa = new Empresa({
    nombre: 'Mi Empresa S.A.',
    rut: '76.123.456-0',
    giro: 'Venta de software',
    direccion: 'Alameda 123',
    comuna: 'Santiago',
    ciudad: 'Santiago',
    email: 'contacto@miempresa.cl'
  });

  const factura = new Factura({
    tipoDte: 33,
    rutReceptor: '77777777',
    dvReceptor: '7',
    items: [{ cantidad: 1, precioUnitario: 1000 }]
  });

  // Force mismatch by overriding calculation methods
  factura.calcularSubtotal = () => 1000;
  factura.calcularIva = () => 190;
  factura.calcularTotal = () => 1200; // 1000 + 190 = 1190 != 1200

  try {
    DteValidator.validar(factura, empresa);
    assert(false, 'Should have thrown DteValidationError for math mismatch');
  } catch (e) {
    assert(e instanceof DteValidationError, 'Error should be DteValidationError');
    assert(e.errores.some(err => err.includes('Error de cuadratura')), 'Error message should contain quadrature error');
  }
}

async function testDecimalAmount() {
  const empresa = new Empresa({
    nombre: 'Mi Empresa S.A.',
    rut: '76.123.456-0',
    giro: 'Venta de software',
    direccion: 'Alameda 123',
    comuna: 'Santiago',
    ciudad: 'Santiago',
    email: 'contacto@miempresa.cl'
  });

  // Factura with decimals.
  // Although the validator rounds them, we test if it still passes if the rounded values sum up.
  const factura = new Factura({
    tipoDte: 33,
    rutReceptor: '77777777',
    dvReceptor: '7',
    items: [
      { cantidad: 1.5, precioUnitario: 100.5 } // subtotal = 150.75
    ]
  });

  // subtotal = 150.75 -> round(150.75) = 151
  // iva = 150.75 * 0.19 = 28.6425 -> round(28.6425) = 29
  // total = 150.75 * 1.19 = 179.3925 -> round(179.3925) = 179
  // 151 + 29 = 180. |180 - 179| = 1.
  // It should PASS because the margin is 1.

  const result = DteValidator.validar(factura, empresa);
  assert(result === true, 'Factura with decimals should be valid if it stays within 1 peso margin after rounding');
}

async function testBoletaWithWithoutRut() {
  const empresa = new Empresa({
    nombre: 'Mi Empresa S.A.',
    rut: '76.123.456-0',
    giro: 'Venta de software',
    direccion: 'Alameda 123',
    comuna: 'Santiago',
    ciudad: 'Santiago',
    email: 'contacto@miempresa.cl'
  });

  // 1. Boleta WITHOUT RUT (valid)
  const boletaNoRut = new Boleta({
    items: [{ cantidad: 1, precioUnitario: 1190 }] // Total 1190, Iva 190, Neto 1000
  });
  assert(DteValidator.validar(boletaNoRut, empresa) === true, 'Boleta without RUT should be valid');

  // 2. Boleta WITH VALID RUT (valid)
  const boletaWithRut = new Boleta({
    rutReceptor: '77777777',
    dvReceptor: '7',
    items: [{ cantidad: 1, precioUnitario: 1190 }]
  });
  assert(DteValidator.validar(boletaWithRut, empresa) === true, 'Boleta with valid RUT should be valid');

  // 3. Boleta WITH INVALID RUT (invalid)
  const boletaInvalidRut = new Boleta({
    rutReceptor: '77777777',
    dvReceptor: '1',
    items: [{ cantidad: 1, precioUnitario: 1190 }]
  });
  try {
    DteValidator.validar(boletaInvalidRut, empresa);
    assert(false, 'Should have thrown DteValidationError for boleta with invalid RUT');
  } catch (e) {
    assert(e instanceof DteValidationError, 'Error should be DteValidationError');
    assert(e.errores.some(err => err.includes('Receptor: El RUT ingresado no es válido')), 'Error message should contain receiver RUT error');
  }
}

async function runTests() {
  console.log('Running DteValidator Unit Tests...');
  const tests = [
    testValidFactura,
    testInvalidIssuerRut,
    testInvalidReceiverRut,
    testMissingGiro,
    testMathMismatch,
    testDecimalAmount,
    testBoletaWithWithoutRut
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
      if (error.errores) {
        console.error('Validation errors:', error.errores);
      } else {
        console.error(error);
      }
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
