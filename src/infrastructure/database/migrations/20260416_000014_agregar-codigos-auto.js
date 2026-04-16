import { DataTypes } from 'sequelize';

/**
 * Migración: agregar códigos auto-incrementales estandarizados
 *
 * - empleados.codigo       VARCHAR(20) UNIQUE NULL  → formato EMP-000001
 * - asientos_contables.numero VARCHAR(20) UNIQUE NULL → formato ASI-000001
 *
 * Facturacion (numero), Proyectos (codigo) e Inventario (codigo) ya tienen
 * su columna en la BD; solo se migra la lógica de generación al repositorio.
 */
export async function up(queryInterface) {
  // ── Empleados: agregar campo codigo ──────────────────────────────────────
  await queryInterface.addColumn('empleados', 'codigo', {
    type: DataTypes.STRING(20),
    allowNull: true, // null hasta que se asigne post-INSERT
    unique: true,
  });

  await queryInterface.addIndex('empleados', ['codigo'], {
    name: 'empleados_codigo_idx',
    unique: true,
  });

  // ── Asientos contables: agregar campo numero ──────────────────────────────
  await queryInterface.addColumn('asientos_contables', 'numero', {
    type: DataTypes.STRING(20),
    allowNull: true, // null hasta que se asigne post-INSERT
    unique: true,
  });

  await queryInterface.addIndex('asientos_contables', ['numero'], {
    name: 'asientos_numero_idx',
    unique: true,
  });
}

export async function down(queryInterface) {
  await queryInterface.removeIndex('empleados', 'empleados_codigo_idx');
  await queryInterface.removeColumn('empleados', 'codigo');

  await queryInterface.removeIndex('asientos_contables', 'asientos_numero_idx');
  await queryInterface.removeColumn('asientos_contables', 'numero');
}
