/**
 * Migración: Corrección de tipos monetarios y Foreign Keys faltantes (Auditoría v2.5)
 * Fecha: 2026-05-14
 * 
 * Cambios:
 * 1. Conversión de DECIMAL a BIGINT en lineas_asiento (CLP no tiene decimales).
 * 2. Adición de factura_id y gasto_id a asientos_contables para trazabilidad.
 * 3. Adición de Foreign Keys físicas faltantes en depreciaciones y facturas.
 */

export const up = async (queryInterface, Sequelize) => {
  // 1. Corregir tipos DECIMAL a BIGINT en lineas_asiento
  // PostgreSQL permite la conversión de DECIMAL a BIGINT si los datos son compatibles.
  await queryInterface.changeColumn('lineas_asiento', 'debe', {
    type: Sequelize.BIGINT,
    allowNull: false,
    defaultValue: 0,
  });
  await queryInterface.changeColumn('lineas_asiento', 'haber', {
    type: Sequelize.BIGINT,
    allowNull: false,
    defaultValue: 0,
  });

  // 2. Agregar columnas de trazabilidad a asientos_contables
  await queryInterface.addColumn('asientos_contables', 'factura_id', {
    type: Sequelize.INTEGER,
    allowNull: true,
    references: { model: 'facturas', key: 'id' },
    onDelete: 'SET NULL',
  });
  await queryInterface.addColumn('asientos_contables', 'gasto_id', {
    type: Sequelize.INTEGER,
    allowNull: true,
    references: { model: 'gastos', key: 'id' },
    onDelete: 'SET NULL',
  });

  // 3. Agregar FK faltante en depreciaciones_activo
  await queryInterface.addConstraint('depreciaciones_activo', {
    fields: ['asiento_id'],
    type: 'foreign key',
    name: 'fk_depreciaciones_asiento',
    references: { table: 'asientos_contables', field: 'id' },
    onDelete: 'SET NULL',
  });

  // 4. Agregar FK faltante en facturas (cliente_id)
  // Nota: Si ya existen registros con cliente_id que no existen en clientes, esto fallará.
  // Pero según AGENTS.md, la integridad referencial es prioritaria.
  await queryInterface.addConstraint('facturas', {
    fields: ['cliente_id'],
    type: 'foreign key',
    name: 'fk_facturas_cliente',
    references: { table: 'clientes', field: 'id' },
    onDelete: 'RESTRICT',
  });

  // 5. Corregir 'naturaleza' en cuentas_contables (Set NOT NULL)
  // Primero poblamos los valores NULL según el tipo de cuenta
  await queryInterface.sequelize.query(`
    UPDATE cuentas_contables 
    SET naturaleza = CASE 
      WHEN tipo IN ('activo', 'costo', 'gasto') THEN 'deudora'::"enum_cuentas_contables_naturaleza"
      WHEN tipo IN ('pasivo', 'patrimonio', 'ingreso') THEN 'acreedora'::"enum_cuentas_contables_naturaleza"
    END
    WHERE naturaleza IS NULL;
  `);

  await queryInterface.changeColumn('cuentas_contables', 'naturaleza', {
    type: Sequelize.ENUM('deudora', 'acreedora'),
    allowNull: false,
  });
};

export const down = async (queryInterface, Sequelize) => {
  await queryInterface.changeColumn('cuentas_contables', 'naturaleza', {
    type: Sequelize.ENUM('deudora', 'acreedora'),
    allowNull: true,
  });
  await queryInterface.removeConstraint('facturas', 'fk_facturas_cliente');
  await queryInterface.removeConstraint('depreciaciones_activo', 'fk_depreciaciones_asiento');
  await queryInterface.removeColumn('asientos_contables', 'gasto_id');
  await queryInterface.removeColumn('asientos_contables', 'factura_id');
  await queryInterface.changeColumn('lineas_asiento', 'debe', {
    type: Sequelize.DECIMAL(15, 2),
    allowNull: false,
    defaultValue: 0,
  });
  await queryInterface.changeColumn('lineas_asiento', 'haber', {
    type: Sequelize.DECIMAL(15, 2),
    allowNull: false,
    defaultValue: 0,
  });
};
