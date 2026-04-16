/**
 * Migración: crear tabla tareas
 * Fecha: 2026-04-15
 * Módulo: Proyectos
 *
 * Espejo de: src/infrastructure/database/models/TareaModel.js
 *   tableName: 'tareas'
 *   timestamps: true, underscored: true
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.createTable('tareas', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    proyecto_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'proyectos', key: 'id' },
      onDelete: 'CASCADE',
    },
    titulo: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    descripcion: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    estado: {
      type: DataTypes.ENUM('pendiente', 'en_progreso', 'completada'),
      allowNull: false,
      defaultValue: 'pendiente',
    },
    fecha_vencimiento: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    responsable: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    horas_estimadas: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: false,
      defaultValue: 0,
    },
    horas_reales: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: false,
      defaultValue: 0,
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

  await queryInterface.addIndex('tareas', ['proyecto_id'], {
    name: 'idx_tareas_proyecto_id',
  });
  await queryInterface.addIndex('tareas', ['estado'], {
    name: 'idx_tareas_estado',
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('tareas');
  await queryInterface.sequelize.query(
    'DROP TYPE IF EXISTS "enum_tareas_estado";'
  );
};
