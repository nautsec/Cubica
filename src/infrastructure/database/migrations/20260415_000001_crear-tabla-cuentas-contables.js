/**
 * Migración: crear tabla cuentas_contables
 * Fecha: 2026-04-15
 * Módulo: Contabilidad — Plan de Cuentas
 *
 * Espejo de: src/infrastructure/database/models/CuentaContableModel.js
 *   tableName: 'cuentas_contables'
 *   timestamps: true, underscored: true
 *
 * Notas:
 *  - `codigo_padre` es referencia lógica a otra fila de la misma tabla
 *    (jerarquía de cuentas). Se maneja como STRING para portabilidad y
 *    porque el código puede cambiar de nivel sin FK cascades complejos.
 *  - Solo las cuentas con es_detalle=true admiten movimientos (lineas_asiento).
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.createTable('cuentas_contables', {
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
    tipo: {
      type: DataTypes.ENUM('activo', 'pasivo', 'patrimonio', 'ingreso', 'costo', 'gasto'),
      allowNull: false,
    },
    nivel: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    codigo_padre: {
      type: DataTypes.STRING(30),
      allowNull: true,
      defaultValue: null,
    },
    es_detalle: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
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

  // Búsqueda por tipo (balance, estado de resultados)
  await queryInterface.addIndex('cuentas_contables', ['tipo'], {
    name: 'idx_cuentas_contables_tipo',
  });

  // Búsqueda por árbol (cuentas hijas de un padre)
  await queryInterface.addIndex('cuentas_contables', ['codigo_padre'], {
    name: 'idx_cuentas_contables_codigo_padre',
  });

  // Filtrado de cuentas activas de detalle (las que admiten movimientos)
  await queryInterface.addIndex('cuentas_contables', ['es_detalle', 'activa'], {
    name: 'idx_cuentas_contables_detalle_activa',
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('cuentas_contables');
  await queryInterface.sequelize.query(
    'DROP TYPE IF EXISTS "enum_cuentas_contables_tipo";'
  );
};
