/**
 * Migración: crear tabla lineas_asiento
 * Fecha: 2026-04-15
 * Módulo: Contabilidad — Líneas de partida doble
 *
 * Espejo de: src/infrastructure/database/models/LineaAsientoModel.js
 *   tableName: 'lineas_asiento'
 *   timestamps: false, underscored: true
 *
 * Notas:
 *  - Esta tabla DEPENDE de 'asientos_contables' y 'cuentas_contables'.
 *    Debe aplicarse DESPUÉS de las migraciones de esas dos tablas.
 *  - `debe` y `haber` usan DECIMAL(15,2) — nunca FLOAT para valores monetarios.
 *  - ON DELETE CASCADE en asiento_id: si se elimina un asiento, se eliminan
 *    todas sus líneas automáticamente.
 *  - ON DELETE RESTRICT en cuenta_id: no se puede eliminar una cuenta que
 *    tenga movimientos registrados.
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.createTable('lineas_asiento', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    asiento_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'asientos_contables', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    cuenta_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'cuentas_contables', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    debe: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00,
    },
    haber: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00,
    },
    // Sin timestamps (timestamps: false en el modelo)
  });

  // Consultas por asiento (obtener todas las líneas de un asiento)
  await queryInterface.addIndex('lineas_asiento', ['asiento_id'], {
    name: 'idx_lineas_asiento_asiento_id',
  });

  // Libro mayor: movimientos por cuenta
  await queryInterface.addIndex('lineas_asiento', ['cuenta_id'], {
    name: 'idx_lineas_asiento_cuenta_id',
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  // Eliminar primero la tabla con FK antes que las tablas referenciadas
  await queryInterface.dropTable('lineas_asiento');
};
