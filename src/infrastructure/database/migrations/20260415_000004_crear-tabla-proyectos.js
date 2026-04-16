/**
 * Migración: crear tabla proyectos
 * Fecha: 2026-04-15
 * Módulo: Proyectos
 *
 * Espejo de: src/infrastructure/database/models/ProyectoModel.js
 *   tableName: 'proyectos'
 *   timestamps: true, underscored: true
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.createTable('proyectos', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    codigo: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
    },
    nombre: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    descripcion: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    cliente_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    cliente_nombre: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    estado: {
      type: DataTypes.ENUM('planificado', 'activo', 'en_pausa', 'completado', 'cancelado'),
      allowNull: false,
      defaultValue: 'planificado',
    },
    presupuesto: {
      type: DataTypes.DECIMAL(14, 2),
      allowNull: false,
      defaultValue: 0,
    },
    fecha_inicio: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    fecha_fin: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    cuenta_contable_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    factura_ids: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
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

  await queryInterface.addIndex('proyectos', ['estado'], {
    name: 'idx_proyectos_estado',
  });
  await queryInterface.addIndex('proyectos', ['cliente_id'], {
    name: 'idx_proyectos_cliente_id',
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('proyectos');
  await queryInterface.sequelize.query(
    'DROP TYPE IF EXISTS "enum_proyectos_estado";'
  );
};
