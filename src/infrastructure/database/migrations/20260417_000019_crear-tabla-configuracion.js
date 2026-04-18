/**
 * Migración: crear tabla configuracion
 * Fecha: 2026-04-17
 * Módulo: Administración
 *
 * Tabla clave/valor para parámetros globales del sistema.
 * La clave `iva_tasa` es solo lectura desde la UI.
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.createTable('configuracion', {
    clave: {
      type: DataTypes.STRING(100),
      primaryKey: true,
      allowNull: false,
    },
    valor: {
      type: DataTypes.TEXT,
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

  // Insertar valores por defecto
  await queryInterface.bulkInsert('configuracion', [
    { clave: 'factura_prefijo', valor: 'F', created_at: new Date(), updated_at: new Date() },
    { clave: 'factura_siguiente_numero', valor: '1', created_at: new Date(), updated_at: new Date() },
    { clave: 'nota_venta_prefijo', valor: 'NV', created_at: new Date(), updated_at: new Date() },
    { clave: 'presupuesto_prefijo', valor: 'P', created_at: new Date(), updated_at: new Date() },
    { clave: 'moneda', valor: 'CLP', created_at: new Date(), updated_at: new Date() },
    { clave: 'iva_tasa', valor: '0.19', created_at: new Date(), updated_at: new Date() },
    { clave: 'dias_vencimiento_default', valor: '30', created_at: new Date(), updated_at: new Date() },
  ]);
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('configuracion');
};
