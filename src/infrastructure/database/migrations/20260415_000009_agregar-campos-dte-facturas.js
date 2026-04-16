/**
 * Migración: agregar campos DTE SII Chile a la tabla facturas
 * Fecha: 2026-04-15
 * Módulo: Facturación
 *
 * Agrega los campos necesarios para rastrear el estado de un DTE
 * según el Web Service QueryEstDte.jws del SII Chile.
 *
 * Referencia: Manual OI2004_CEDTE_MDE_1.10
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.addColumn('facturas', 'tipo_dte', {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 33, // 33=Factura electrónica, 39=Boleta, 56=ND, 61=NC
  });

  await queryInterface.addColumn('facturas', 'folio_dte', {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: null,
  });

  await queryInterface.addColumn('facturas', 'rut_receptor', {
    type: DataTypes.STRING(8),
    allowNull: true,
    defaultValue: null,
  });

  await queryInterface.addColumn('facturas', 'dv_receptor', {
    type: DataTypes.STRING(1),
    allowNull: true,
    defaultValue: null,
  });

  await queryInterface.addColumn('facturas', 'estado_dte', {
    type: DataTypes.STRING(3),
    allowNull: true,
    defaultValue: null,
    comment: 'Estado DTE SII: DOK|DNK|FAU|FNA|FAN|EMP|TMD|TMC|MMD|MMC|AND|ANC',
  });

  await queryInterface.addColumn('facturas', 'glosa_estado_dte', {
    type: DataTypes.STRING(238),
    allowNull: true,
    defaultValue: null,
  });

  await queryInterface.addColumn('facturas', 'err_code_dte', {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: null,
    comment: 'ERR_CODE retornado por QueryEstDte SII (0-15)',
  });

  await queryInterface.addColumn('facturas', 'fecha_consulta_dte', {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: null,
  });

  await queryInterface.addIndex('facturas', ['estado_dte'], {
    name: 'idx_facturas_estado_dte',
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.removeIndex('facturas', 'idx_facturas_estado_dte');
  await queryInterface.removeColumn('facturas', 'tipo_dte');
  await queryInterface.removeColumn('facturas', 'folio_dte');
  await queryInterface.removeColumn('facturas', 'rut_receptor');
  await queryInterface.removeColumn('facturas', 'dv_receptor');
  await queryInterface.removeColumn('facturas', 'estado_dte');
  await queryInterface.removeColumn('facturas', 'glosa_estado_dte');
  await queryInterface.removeColumn('facturas', 'err_code_dte');
  await queryInterface.removeColumn('facturas', 'fecha_consulta_dte');
};
