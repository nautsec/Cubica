/**
 * Migración: crear tabla gastos
 * Fecha: 2026-04-16
 * Módulo: Gastos / Compras
 *
 * Almacena los documentos de compra (facturas recibidas) importados
 * manualmente desde el RCV del SII o sincronizados vía SiiRcvService.
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.createTable('gastos', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    // Proveedor (emisor del DTE)
    rut_proveedor: {
      type: DataTypes.STRING(12),
      allowNull: false,
      comment: 'RUT del proveedor en formato XX.XXX.XXX-X',
    },
    nombre_proveedor: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    // Datos del DTE SII
    tipo_dte: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 33,
      comment: '33=Factura, 46=Liquidación, 56=N.Débito, 61=N.Crédito',
    },
    folio: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    fecha_emision: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    // Montos en CLP (sin decimales)
    monto_neto: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    monto_iva: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: 'IVA 19%',
    },
    monto_exento: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    monto_total: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    // Estado en RCV SII
    estado_rcv: {
      type: DataTypes.ENUM('REGISTRO', 'PENDIENTE', 'NO_INCLUIR'),
      allowNull: false,
      defaultValue: 'REGISTRO',
    },
    // Clasificación interna
    categoria: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: 'Categoría interna (servicios, materiales, honorarios, etc.)',
    },
    descripcion: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    // Vinculaciones
    proyecto_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    cuenta_contable_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    // Metadatos de sincronización SII
    origen: {
      type: DataTypes.ENUM('manual', 'sii_rcv', 'csv'),
      allowNull: false,
      defaultValue: 'manual',
    },
    fecha_acuse: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    periodo_rcv: {
      type: DataTypes.STRING(6),
      allowNull: true,
      comment: 'Período del RCV en formato AAAAMM',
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

  // Índice único para evitar duplicados por proveedor + tipo + folio
  await queryInterface.addIndex('gastos', ['rut_proveedor', 'tipo_dte', 'folio'], {
    unique: true,
    name: 'gastos_dte_unico',
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('gastos');
};
