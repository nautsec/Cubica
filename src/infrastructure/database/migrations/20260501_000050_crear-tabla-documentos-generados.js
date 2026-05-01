/**
 * Migración: crear tabla documentos_generados
 * Fecha: 2026-05-01
 * Módulo: Sistema Documental
 *
 * Almacena cada documento imprimible emitido por el ERP (facturas, boletas,
 * cotizaciones, órdenes de compra, liquidaciones de sueldo).
 * El contenido HTML renderizado se guarda para reproducirlo en cualquier momento.
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.createTable('documentos_generados', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    tipo: {
      type: DataTypes.ENUM(
        'factura',
        'boleta',
        'cotizacion',
        'orden_compra',
        'liquidacion_sueldo',
      ),
      allowNull: false,
    },
    referencia_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'ID del documento origen en su tabla nativa',
    },
    referencia_nombre: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: 'Ej: "Factura F-000042", "OC-0007"',
    },
    contenido_html: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'HTML renderizado completo del documento',
    },
    generado_por: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'usuarios', key: 'id' },
      onDelete: 'SET NULL',
      comment: 'Usuario que generó el documento (FK opcional)',
    },
    generado_en: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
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

  // Índice compuesto para buscar rápido todos los documentos de una referencia
  await queryInterface.addIndex('documentos_generados', ['tipo', 'referencia_id'], {
    name: 'idx_documentos_tipo_referencia',
  });

  // Índice para listar por fecha descendente
  await queryInterface.addIndex('documentos_generados', ['generado_en'], {
    name: 'idx_documentos_generado_en',
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('documentos_generados');
  await queryInterface.sequelize.query(
    'DROP TYPE IF EXISTS "enum_documentos_generados_tipo";'
  );
};
