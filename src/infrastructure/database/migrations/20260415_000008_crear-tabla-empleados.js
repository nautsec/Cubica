/**
 * Migración: crear tabla empleados
 * Fecha: 2026-04-15
 * Módulo: RRHH
 *
 * Espejo de: src/infrastructure/database/models/EmpleadoModel.js
 *   tableName: 'empleados'
 *   timestamps: true, underscored: true
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.createTable('empleados', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    rut: {
      type: DataTypes.STRING(12),
      allowNull: true,
      unique: true,
    },
    nombre: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    apellido_paterno: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    apellido_materno: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(200),
      allowNull: false,
      unique: true,
    },
    telefono: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    cargo: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    departamento: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    fecha_ingreso: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    fecha_salida: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    estado: {
      type: DataTypes.ENUM('activo', 'inactivo', 'licencia'),
      allowNull: false,
      defaultValue: 'activo',
    },
    tipo_contrato: {
      type: DataTypes.ENUM('indefinido', 'plazo_fijo', 'honorarios'),
      allowNull: false,
      defaultValue: 'indefinido',
    },
    sueldo_base: {
      type: DataTypes.INTEGER,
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

  await queryInterface.addIndex('empleados', ['departamento'], {
    name: 'idx_empleados_departamento',
  });

  await queryInterface.addIndex('empleados', ['estado'], {
    name: 'idx_empleados_estado',
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('empleados');
  // Limpiar ENUMs de PostgreSQL
  await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_empleados_estado";');
  await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_empleados_tipo_contrato";');
};
