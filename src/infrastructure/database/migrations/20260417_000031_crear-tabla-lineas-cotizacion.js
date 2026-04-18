/**
 * Migración: crear tabla lineas_cotizacion
 * Fecha: 2026-04-17
 * Módulo: Clientes / CRM
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.createTable('lineas_cotizacion', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    cotizacion_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'cotizaciones', key: 'id' }, onDelete: 'CASCADE' },
    descripcion: { type: DataTypes.TEXT, allowNull: false },
    cantidad: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    precio_unitario: { type: DataTypes.INTEGER, allowNull: false },
    descuento: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    subtotal_linea: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.addIndex('lineas_cotizacion', ['cotizacion_id'], { name: 'idx_lineas_cotizacion_cotizacion_id' });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('lineas_cotizacion');
};
