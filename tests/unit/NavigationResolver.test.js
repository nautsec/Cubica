import { resolveActiveNavigation } from '../../src/interface/http/app.js';

function expect(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}: expected ${expected}, but got ${actual}`);
  }
}

try {
  console.log('Running NavigationResolver tests...');

  // Test dashboard
  const dashboard = resolveActiveNavigation('/dashboard');
  expect(dashboard.activeSection, 'dashboard', 'Should resolve dashboard');

  // Test clientes
  const clientes = resolveActiveNavigation('/clientes');
  expect(clientes.activeSection, 'clientes', 'Should resolve clientes');

  // Test cotizaciones
  const cotizaciones = resolveActiveNavigation('/clientes/cotizaciones');
  expect(cotizaciones.activeSection, 'cotizaciones', 'Should resolve cotizaciones');

  // Test contabilidad-cierre (New)
  const cierre = resolveActiveNavigation('/contabilidad/cierre');
  expect(cierre.activeSection, 'contabilidad-cierre', 'Should resolve contabilidad-cierre');

  // Test profile vs admin
  const profile = resolveActiveNavigation('/usuarios/perfil');
  expect(profile.activeSection, 'usuarios', 'Should resolve profile as usuarios');

  const admin = resolveActiveNavigation('/admin/usuarios');
  expect(admin.activeSection, 'admin-usuarios', 'Should resolve admin as admin-usuarios');

  // Test RRHH config
  const afp = resolveActiveNavigation('/rrhh/admin/afp');
  expect(afp.activeSection, 'rrhh-config', 'Should resolve rrhh-config');
  expect(afp.activeSubsection, 'afp', 'Should resolve afp subsection');

  // Test unknown
  const unknown = resolveActiveNavigation('/unknown');
  expect(unknown.activeSection, null, 'Should return null for unknown section');

  console.log('All NavigationResolver tests passed!');
} catch (e) {
  console.error('Test failed:', e.message);
  process.exit(1);
}
