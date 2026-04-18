/**
 * Migración: crear tabla cotizaciones
 * Fecha: 2026-04-17
 * Módulo: Clientes / CRM
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.createTable('cotizaciones', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    numero: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    cliente_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'clientes', key: 'id' }, onDelete: 'RESTRICT' },
    oportunidad_id: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'oportunidades', key: 'id' }, onDelete: 'SET NULL' },
    fecha: { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW },
    fecha_vencimiento: { type: DataTypes.DATEONLY, allowNull: true },
    estado: {
      type: DataTypes.ENUM('borrador', 'enviada', 'aceptada', 'rechazada'),
      allowNull: false,
      defaultValue: 'borrador',
    },
    subtotal: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    iva: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    total: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    notas: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.addIndex('cotizaciones', ['cliente_id'], { name: 'idx_cotizaciones_cliente_id' });
  await queryInterface.addIndex('cotizaciones', ['estado'], { name: 'idx_cotizaciones_estado' });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('cotizaciones');
};
