/**
 * Migración: agregar columnas empleado_id y costo_hora en tareas
 * Fecha: 2026-04-16
 * Módulo: Proyectos / Presupuesto — integración RRHH
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.addColumn('tareas', 'empleado_id', {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'empleados', key: 'id' },
    onDelete: 'SET NULL',
  });
  await queryInterface.addColumn('tareas', 'costo_hora', {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Tarifa en CLP por hora (sin decimales)',
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.removeColumn('tareas', 'costo_hora');
  await queryInterface.removeColumn('tareas', 'empleado_id');
};
