/**
 * Migración: ampliar tabla clientes — agregar columna region
 * Fecha: 2026-04-17
 * Módulo: Clientes
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.addColumn('clientes', 'region', {
    type: DataTypes.STRING(100),
    allowNull: true,
    after: 'comuna',
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.removeColumn('clientes', 'region');
};
