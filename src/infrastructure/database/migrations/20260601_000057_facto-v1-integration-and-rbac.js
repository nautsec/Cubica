/**
 * Migración: Integración Facto V1 y Sistema RBAC Dinámico
 * Fecha: 2026-06-01
 * Módulo: Core / Facturación / Clientes / Gastos
 */
import { DataTypes } from 'sequelize';

export const up = async (queryInterface) => {
  const { sequelize } = queryInterface;

  // 1. Tablas para RBAC Dinámico
  await queryInterface.createTable('permisos', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    codigo: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    modulo: { type: DataTypes.STRING(50), allowNull: false },
    descripcion: { type: DataTypes.STRING(255), allowNull: true },
  });

  await queryInterface.createTable('roles', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    nombre: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    descripcion: { type: DataTypes.STRING(255), allowNull: true },
    es_sistema: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    creado_en: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    actualizado_en: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.createTable('rol_permisos', {
    rol_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'roles', key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    permiso_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'permisos', key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
  });
  try {
    await queryInterface.addConstraint('rol_permisos', {
      fields: ['rol_id', 'permiso_id'],
      type: 'unique',
      name: 'rol_permisos_unique_composite',
    });
  } catch (e) {
    console.warn('[Migration] Ignorando error en constraint rol_permisos:', e.message);
  }

  await queryInterface.createTable('usuario_roles', {
    usuario_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'usuarios', key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    rol_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'roles', key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
  });
  
  try {
    await queryInterface.addConstraint('usuario_roles', {
      fields: ['usuario_id', 'rol_id'],
      type: 'unique',
      name: 'usuario_roles_unique_composite',
    });
  } catch (e) {
    console.warn('[Migration] Ignorando error en constraint usuario_roles:', e.message);
  }

  // 2. Modificaciones en Tablas Existentes
  
  // Usuarios
  const tableUsuarios = await queryInterface.describeTable('usuarios');
  if (!tableUsuarios.es_super_admin) {
    await queryInterface.addColumn('usuarios', 'es_super_admin', {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
  }

  // Facturas (Campos Receptor DTE y ID Externo)
  const tableFacturas = await queryInterface.describeTable('facturas');
  if (!tableFacturas.documento_id) {
    await queryInterface.addColumn('facturas', 'documento_id', { type: DataTypes.INTEGER, allowNull: true });
  }
  if (!tableFacturas.cliente_direccion) {
    await queryInterface.addColumn('facturas', 'cliente_direccion', { type: DataTypes.TEXT, allowNull: true });
  }
  if (!tableFacturas.cliente_comuna) {
    await queryInterface.addColumn('facturas', 'cliente_comuna', { type: DataTypes.STRING(100), allowNull: true });
  }
  if (!tableFacturas.cliente_ciudad) {
    await queryInterface.addColumn('facturas', 'cliente_ciudad', { type: DataTypes.STRING(100), allowNull: true });
  }
  if (!tableFacturas.cliente_giro) {
    await queryInterface.addColumn('facturas', 'cliente_giro', { type: DataTypes.TEXT, allowNull: true });
  }

  // Gastos (ID Externo)
  const tableGastos = await queryInterface.describeTable('gastos');
  if (!tableGastos.documento_id) {
    await queryInterface.addColumn('gastos', 'documento_id', { type: DataTypes.INTEGER, allowNull: true });
  }

  // Líneas de Cotización (Vínculo Inventario)
  const tableLineasCot = await queryInterface.describeTable('lineas_cotizacion');
  if (!tableLineasCot.producto_id) {
    await queryInterface.addColumn('lineas_cotizacion', 'producto_id', { type: DataTypes.INTEGER, allowNull: true });
  }

  // 3. ENUM: Agregar estado 'convertida' a Cotizaciones
  // Note: IF NOT EXISTS for ADD VALUE is only supported in PG 12+ or using a workaround.
  // We'll use a transaction block with exception handling if needed, or check description.
  try {
    await sequelize.query("ALTER TYPE enum_cotizaciones_estado ADD VALUE IF NOT EXISTS 'convertida'");
  } catch (e) {
    // Si ya existe o falla por versión, ignoramos
    console.warn('[Migration] Ignorando error en ALTER TYPE convertida:', e.message);
  }

  // 4. SEED: Datos iniciales de RBAC
  const PERMISOS_DATA = [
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

  console.log('[Migration] Insertando permisos base...');
  for (const p of PERMISOS_DATA) {
    await sequelize.query(
      `INSERT INTO permisos (modulo, codigo, descripcion) 
       VALUES (:modulo, :codigo, :descripcion) 
       ON CONFLICT (codigo) DO NOTHING`,
      { replacements: p }
    );
  }

  // Crear Rol Administracion por defecto
  console.log('[Migration] Creando rol administración...');
  await sequelize.query(
    `INSERT INTO roles (nombre, descripcion, es_sistema, creado_en, actualizado_en) 
     VALUES ('administracion', 'Acceso total al sistema', true, NOW(), NOW()) 
     ON CONFLICT (nombre) DO NOTHING`
  );

  // Vincular todos los permisos al rol administracion
  const [rolAdmin] = await sequelize.query("SELECT id FROM roles WHERE nombre = 'administracion'");
  const allPermisos = await sequelize.query("SELECT id FROM permisos");
  
  if (rolAdmin.length > 0 && allPermisos[0].length > 0) {
    console.log('[Migration] Vinculando permisos al rol administrador...');
    for (const p of allPermisos[0]) {
      await sequelize.query(
        `INSERT INTO rol_permisos (rol_id, permiso_id) 
         VALUES (:rolId, :permisoId) 
         ON CONFLICT DO NOTHING`,
        { replacements: { rolId: rolAdmin[0].id, permisoId: p.id } }
      );
    }
  }
};

export const down = async (queryInterface) => {
  await queryInterface.removeColumn('usuarios', 'es_super_admin');
  await queryInterface.removeColumn('facturas', 'documento_id');
  await queryInterface.removeColumn('facturas', 'cliente_direccion');
  await queryInterface.removeColumn('facturas', 'cliente_comuna');
  await queryInterface.removeColumn('facturas', 'cliente_ciudad');
  await queryInterface.removeColumn('facturas', 'cliente_giro');
  await queryInterface.removeColumn('gastos', 'documento_id');
  await queryInterface.removeColumn('lineas_cotizacion', 'producto_id');
  
  await queryInterface.dropTable('usuario_roles');
  await queryInterface.dropTable('rol_permisos');
  await queryInterface.dropTable('roles');
  await queryInterface.dropTable('permisos');
};
