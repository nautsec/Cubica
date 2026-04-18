/**
 * Migración: agregar columna notas a tabla facturas
 * Fecha: 2026-04-17
 * Módulo: Facturación
 */
import { DataTypes } from 'sequelize';

/**
 * @param {import('sequelize').QueryInterface} queryInterface
 */
export const up = async (queryInterface) => {
  await queryInterface.addColumn('facturas', 'notas', {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: null,
  });
};

/**
 * @param {import('sequelize').QueryInterface} queryInterface
 */
export const down = async (queryInterface) => {
  await queryInterface.removeColumn('facturas', 'notas');
};
