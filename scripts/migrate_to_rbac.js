import sequelize from '../src/infrastructure/database/connection.js';
import PermisoModel from '../src/infrastructure/database/models/PermisoModel.js';
import RolModel from '../src/infrastructure/database/models/RolModel.js';
import UsuarioModel from '../src/infrastructure/database/models/UsuarioModel.js';
import '../src/infrastructure/database/models/associations.js'; // Ensure associations are loaded

const PERMISOS = [
  { modulo: 'ventas', codigo: 'ventas:ver', descripcion: 'Ver ventas' },
  { modulo: 'ventas', codigo: 'ventas:gestionar', descripcion: 'Gestionar ventas' },
  { modulo: 'ventas', codigo: 'ventas:emitir-dte', descripcion: 'Emitir DTE' },
  { modulo: 'ventas', codigo: 'ventas:pagar', descripcion: 'Pagar ventas' },
  { modulo: 'ventas', codigo: 'ventas:sincronizar', descripcion: 'Sincronizar ventas' },
  { modulo: 'ventas', codigo: 'ventas:imprimir', descripcion: 'Imprimir ventas' },
  { modulo: 'compras', codigo: 'compras:ver', descripcion: 'Ver compras' },
  { modulo: 'compras', codigo: 'compras:gestionar', descripcion: 'Gestionar compras' },
  { modulo: 'compras', codigo: 'compras:importar', descripcion: 'Importar compras' },
  { modulo: 'compras', codigo: 'compras:sincronizar', descripcion: 'Sincronizar compras' },
  { modulo: 'inventario', codigo: 'inventario:ver', descripcion: 'Ver inventario' },
  { modulo: 'inventario', codigo: 'inventario:gestionar', descripcion: 'Gestionar inventario' },
  { modulo: 'inventario', codigo: 'inventario:movimientos', descripcion: 'Registrar movimientos' },
  { modulo: 'inventario', codigo: 'inventario:emitir-guia', descripcion: 'Emitir Guías' },
  { modulo: 'rrhh', codigo: 'rrhh:empleados', descripcion: 'Gestionar empleados' },
  { modulo: 'rrhh', codigo: 'rrhh:asistencia', descripcion: 'Asistencia' },
  { modulo: 'rrhh', codigo: 'rrhh:liquidaciones', descripcion: 'Liquidaciones' },
  { modulo: 'rrhh', codigo: 'rrhh:pagar', descripcion: 'Pagar sueldos' },
  { modulo: 'rrhh', codigo: 'rrhh:configuracion', descripcion: 'Config RRHH' },
  { modulo: 'admin', codigo: 'admin:empresa', descripcion: 'Config empresa' },
  { modulo: 'admin', codigo: 'admin:configuracion', descripcion: 'Config global' },
  { modulo: 'admin', codigo: 'admin:plantillas', descripcion: 'Plantillas' },
  { modulo: 'admin', codigo: 'admin:usuarios', descripcion: 'Usuarios y roles' },
  { modulo: 'contabilidad', codigo: 'contabilidad:ver', descripcion: 'Ver conta' },
  { modulo: 'contabilidad', codigo: 'contabilidad:asientos', descripcion: 'Asientos conta' },
  { modulo: 'proyectos', codigo: 'proyectos:ver', descripcion: 'Ver proyectos' },
  { modulo: 'proyectos', codigo: 'proyectos:gestionar', descripcion: 'Gestionar proyectos' },
  { modulo: 'proyectos', codigo: 'proyectos:tareas', descripcion: 'Gestionar tareas' },
  { modulo: 'proyectos', codigo: 'proyectos:vincular', descripcion: 'Vincular docs' },
  { modulo: 'banco', codigo: 'banco:ver', descripcion: 'Ver banco' },
  { modulo: 'banco', codigo: 'banco:importar', descripcion: 'Importar cartola' },
  { modulo: 'banco', codigo: 'banco:conciliar', descripcion: 'Conciliar movs' }
];

const ROLES_LEGACY = {
  administracion: ['ventas:ver', 'ventas:gestionar', 'ventas:emitir-dte', 'ventas:pagar', 'ventas:sincronizar', 'ventas:imprimir', 'compras:ver', 'compras:gestionar', 'compras:importar', 'compras:sincronizar', 'inventario:ver', 'inventario:gestionar', 'inventario:movimientos', 'inventario:emitir-guia', 'rrhh:empleados', 'rrhh:asistencia', 'rrhh:liquidaciones', 'rrhh:pagar', 'rrhh:configuracion', 'admin:empresa', 'admin:configuracion', 'admin:plantillas', 'admin:usuarios', 'contabilidad:ver', 'contabilidad:asientos', 'proyectos:ver', 'proyectos:gestionar', 'proyectos:tareas', 'proyectos:vincular', 'banco:ver', 'banco:importar', 'banco:conciliar'],
  contador: ['ventas:ver', 'ventas:pagar', 'ventas:sincronizar', 'ventas:emitir-dte', 'compras:ver', 'compras:sincronizar', 'rrhh:asistencia', 'rrhh:liquidaciones', 'rrhh:pagar', 'contabilidad:ver', 'contabilidad:asientos', 'proyectos:ver', 'proyectos:vincular', 'banco:ver', 'banco:importar', 'banco:conciliar'],
  comercial: ['ventas:ver', 'ventas:gestionar', 'ventas:imprimir', 'proyectos:ver', 'proyectos:gestionar'],
  rrhh: ['rrhh:empleados', 'rrhh:asistencia', 'rrhh:liquidaciones'],
  bodega: ['inventario:ver', 'inventario:gestionar', 'inventario:movimientos', 'inventario:emitir-guia'],
  operaciones: ['proyectos:ver', 'proyectos:tareas']
};

async function migrate() {
  console.log('Iniciando migración a RBAC...');
  
  // Sync ONLY new models and UsuarioModel (for the new column)
  await PermisoModel.sync({ alter: true });
  await RolModel.sync({ alter: true });
  await (await import('../src/infrastructure/database/models/RolPermisoModel.js')).default.sync({ alter: true });
  await (await import('../src/infrastructure/database/models/UsuarioRolModel.js')).default.sync({ alter: true });
  await UsuarioModel.sync({ alter: true });

  console.log('Creando permisos...');
  for (const p of PERMISOS) {
    await PermisoModel.findOrCreate({ where: { codigo: p.codigo }, defaults: p });
  }

  console.log('Creando roles base y asignando permisos...');
  for (const [rolNombre, codigosPermisos] of Object.entries(ROLES_LEGACY)) {
    const [rol] = await RolModel.findOrCreate({ where: { nombre: rolNombre }, defaults: { esSistema: true } });
    const permisos = await PermisoModel.findAll({ where: { codigo: codigosPermisos } });
    await rol.setPermisos(permisos);
  }

  console.log('Migrando usuarios existentes...');
  const usuarios = await UsuarioModel.findAll();
  for (const u of usuarios) {
    // If user has a legacy role, assign the new role
    if (u.rol) {
      const rol = await RolModel.findOne({ where: { nombre: u.rol } });
      if (rol) {
        await u.addRolesRbac(rol); // Using the alias 'rolesRbac' defined in associations.js
        console.log(`Usuario ${u.email} migrado al rol ${rol.nombre}`);
      }
      
      // If legacy role was administracion, we can also make them super admin for safety
      if (u.rol === 'administracion') {
        u.esSuperAdmin = true;
        await u.save();
        console.log(`Usuario ${u.email} marcado como Super Admin`);
      }
    }
  }

  console.log('✅ Migración a RBAC completada.');
  process.exit(0);
}
migrate().catch(err => {
  console.error('❌ Error en migración:', err);
  process.exit(1);
});
