/**
 * Migración: agregar columna descripcion a configuracion y seeds de prefijos
 * Fecha: 2026-04-17
 * Módulo: Administración
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  // Agregar columna descripcion (nullable) a la tabla configuracion
  await queryInterface.addColumn('configuracion', 'descripcion', {
    type: DataTypes.STRING(300),
    allowNull: true,
    defaultValue: null,
  });

  // Seeds de prefijos requeridos por el estándar del sistema
  // ON CONFLICT DO NOTHING para no romper instalaciones existentes
  await queryInterface.sequelize.query(`
    INSERT INTO configuracion (clave, valor, descripcion, created_at, updated_at)
    VALUES
      ('PREFIJO_FACTURA', 'F-', 'Prefijo para numeración de facturas', NOW(), NOW()),
      ('PREFIJO_OC',      'OC-', 'Prefijo para órdenes de compra', NOW(), NOW()),
      ('PREFIJO_COTIZACION', 'COT-', 'Prefijo para cotizaciones comerciales', NOW(), NOW())
    ON CONFLICT (clave) DO NOTHING
  `);
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.removeColumn('configuracion', 'descripcion');

  await queryInterface.bulkDelete('configuracion', {
    clave: ['PREFIJO_FACTURA', 'PREFIJO_OC', 'PREFIJO_COTIZACION'],
  });
};
