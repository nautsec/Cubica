/**
 * Migración: crear tabla clientes
 * Fecha: 2026-04-15
 * Módulo: Clientes
 *
 * Espejo de: src/infrastructure/database/models/ClienteModel.js
 *   tableName: 'clientes'
 *   timestamps: true, underscored: true
 */
import { DataTypes } from 'sequelize';

/**
 * @param {import('sequelize').QueryInterface} queryInterface
 */
export const up = async (queryInterface) => {
  await queryInterface.createTable('clientes', {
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
    rfc: {
      type: DataTypes.STRING(13),
      allowNull: true,
      unique: true,
    },
    tipo: {
      type: DataTypes.ENUM('persona_fisica', 'persona_moral'),
      allowNull: false,
      defaultValue: 'persona_moral',
    },
    email: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    telefono: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    direccion: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    contacto: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    estado: {
      type: DataTypes.ENUM('activo', 'inactivo'),
      allowNull: false,
      defaultValue: 'activo',
    },
    notas: {
      type: DataTypes.TEXT,
      allowNull: true,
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

  await queryInterface.addIndex('clientes', ['estado'], {
    name: 'idx_clientes_estado',
  });

  await queryInterface.addIndex('clientes', ['rfc'], {
    name: 'idx_clientes_rfc',
  });

  await queryInterface.addIndex('clientes', ['tipo'], {
    name: 'idx_clientes_tipo',
  });
};

/**
 * @param {import('sequelize').QueryInterface} queryInterface
 */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('clientes');
  await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_clientes_tipo";');
  await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_clientes_estado";');
};
