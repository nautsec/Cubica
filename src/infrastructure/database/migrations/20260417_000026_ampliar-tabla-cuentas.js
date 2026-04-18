/**
 * Migración: ampliar tabla cuentas_contables
 * Fecha: 2026-04-17
 * Módulo: Contabilidad — Plan de Cuentas SII
 *
 * Agrega la columna `naturaleza` (deudora | acreedora) que indica qué lado
 * (Debe o Haber) incrementa el saldo de la cuenta, según el plan SII Chile:
 *   - Activos y Gastos → deudora  (aumentan con Debe)
 *   - Pasivos, Patrimonio e Ingresos → acreedora (aumentan con Haber)
 *   - Depreciación Acumulada (1.2.02.*) → acreedora (cuenta de valuación)
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.addColumn('cuentas_contables', 'naturaleza', {
    type: DataTypes.ENUM('deudora', 'acreedora'),
    allowNull: true,
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.removeColumn('cuentas_contables', 'naturaleza');
  // Limpiar el tipo ENUM en PostgreSQL
  await queryInterface.sequelize.query(
    'DROP TYPE IF EXISTS "enum_cuentas_contables_naturaleza";'
  );
};
