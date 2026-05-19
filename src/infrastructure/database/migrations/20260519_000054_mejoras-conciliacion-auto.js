/**
 * Migración: mejoras conciliacion auto
 * Fecha: 2026-05-19
 * Módulo: Banco / Tesorería
 *
 * Agrega campos de auditoría para la conciliación automatizada.
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.addColumn('movimientos_bancarios', 'metodo_conciliacion', {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: 'manual, auto_rut, auto_nombre',
  });

  await queryInterface.addColumn('movimientos_bancarios', 'conciliado_por', {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'ID del usuario o "sistema"',
  });

  await queryInterface.addColumn('movimientos_bancarios', 'fecha_conciliacion', {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Fecha y hora en que se realizó la conciliación',
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.removeColumn('movimientos_bancarios', 'metodo_conciliacion');
  await queryInterface.removeColumn('movimientos_bancarios', 'conciliado_por');
  await queryInterface.removeColumn('movimientos_bancarios', 'fecha_conciliacion');
};
