/**
 * Migración: crear tabla plantillas_documentos
 * Fecha: 2026-04-17
 * Módulo: Administración
 *
 * Almacena plantillas EJS para impresión/PDF de documentos tributarios.
 * Solo una plantilla por tipo puede ser default (es_default = true).
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.createTable('plantillas_documentos', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    tipo: {
      type: DataTypes.ENUM('factura', 'nota_de_venta', 'presupuesto'),
      allowNull: false,
    },
    nombre: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    contenido_ejs: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    es_default: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    activa: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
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
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('plantillas_documentos');
  await queryInterface.sequelize.query(
    'DROP TYPE IF EXISTS "enum_plantillas_documentos_tipo";'
  );
};
