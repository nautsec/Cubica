/**
 * Migración: agregar region y representante_legal a tabla empresa
 * Fecha: 2026-04-17
 * Módulo: Administración
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.addColumn('empresa', 'region', {
    type: DataTypes.STRING(100),
    allowNull: true,
  });

  await queryInterface.addColumn('empresa', 'representante_legal', {
    type: DataTypes.STRING(200),
    allowNull: true,
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.removeColumn('empresa', 'region');
  await queryInterface.removeColumn('empresa', 'representante_legal');
};
