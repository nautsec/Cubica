/**
 * Migración: agregar tipo a asientos_contables
 * Fecha: 2026-04-17
 * Módulo: Contabilidad — Libro Diario
 *
 * Agrega la columna `tipo` al asiento contable para clasificarlo:
 *   diario    → operación normal del período
 *   ajuste    → corrección de cuentas al cierre
 *   apertura  → asiento de apertura del ejercicio
 *   cierre    → asiento de cierre del ejercicio
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.addColumn('asientos_contables', 'tipo', {
    type: DataTypes.ENUM('diario', 'ajuste', 'apertura', 'cierre'),
    allowNull: false,
    defaultValue: 'diario',
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.removeColumn('asientos_contables', 'tipo');
  await queryInterface.sequelize.query(
    'DROP TYPE IF EXISTS "enum_asientos_contables_tipo";'
  );
};
