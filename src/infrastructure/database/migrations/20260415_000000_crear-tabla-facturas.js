/**
 * Migración: crear tabla facturas
 * Fecha: 2026-04-15
 * Módulo: Facturación
 *
 * Espejo de: src/infrastructure/database/models/FacturaModel.js
 *   tableName: 'facturas'
 *   timestamps: true, underscored: true
 */
import { DataTypes } from 'sequelize';

/**
 * @param {import('sequelize').QueryInterface} queryInterface
 */
export const up = async (queryInterface) => {
  await queryInterface.createTable('facturas', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    numero: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
    },
    cliente_id: {
      type: DataTypes.INTEGER,
      allowNull: false, // Modificado a allowNull: true en migración 000042 (soporte boletas SII)
    },
    cliente_nombre: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    items: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    estado: {
      type: DataTypes.ENUM('pendiente', 'pagado', 'vencido', 'anulado'),
      allowNull: false,
      defaultValue: 'pendiente',
    },
    fecha_emision: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    fecha_vencimiento: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  });

  // Índice para búsqueda por cliente
  await queryInterface.addIndex('facturas', ['cliente_id'], {
    name: 'idx_facturas_cliente_id',
  });

  // Índice para filtrado por estado
  await queryInterface.addIndex('facturas', ['estado'], {
    name: 'idx_facturas_estado',
  });
};

/**
 * @param {import('sequelize').QueryInterface} queryInterface
 */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('facturas');
  // PostgreSQL deja el tipo ENUM huérfano al hacer dropTable
  await queryInterface.sequelize.query(
    'DROP TYPE IF EXISTS "enum_facturas_estado";'
  );
};
