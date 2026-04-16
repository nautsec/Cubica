/**
 * Migración: agregar columna costo_real en proyectos
 * Fecha: 2026-04-16
 * Módulo: Proyectos / Presupuesto
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.addColumn('proyectos', 'costo_real', {
    type: DataTypes.DECIMAL(14, 2),
    allowNull: false,
    defaultValue: 0,
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.removeColumn('proyectos', 'costo_real');
};
