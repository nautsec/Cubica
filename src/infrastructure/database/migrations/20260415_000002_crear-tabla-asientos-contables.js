/**
 * Migración: crear tabla asientos_contables
 * Fecha: 2026-04-15
 * Módulo: Contabilidad — Asientos / Pólizas
 *
 * Espejo de: src/infrastructure/database/models/AsientoContableModel.js
 *   tableName: 'asientos_contables'
 *   timestamps: true, underscored: true
 *
 * Notas:
 *  - `periodo` almacena el periodo contable como 'YYYY-MM' (ej. '2026-04').
 *    Los asientos en periodos cerrados no deben modificarse (regla de dominio,
 *    no FK — se controla en la capa application/).
 *  - El balance entre debe y haber se valida en la entidad AsientoContable,
 *    no a nivel de DB, para mantener mensajes de error claros en el dominio.
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.createTable('asientos_contables', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    fecha: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    concepto: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    estado: {
      type: DataTypes.ENUM('borrador', 'confirmado'),
      allowNull: false,
      defaultValue: 'borrador',
    },
    periodo: {
      // Formato YYYY-MM (ej. '2026-04')
      type: DataTypes.STRING(7),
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

  // Filtrado de asientos por periodo (libro mayor, balance)
  await queryInterface.addIndex('asientos_contables', ['periodo'], {
    name: 'idx_asientos_contables_periodo',
  });

  // Filtrado por estado (borradores pendientes de confirmar)
  await queryInterface.addIndex('asientos_contables', ['estado'], {
    name: 'idx_asientos_contables_estado',
  });

  // Ordenamiento cronológico (vista de diario)
  await queryInterface.addIndex('asientos_contables', ['fecha'], {
    name: 'idx_asientos_contables_fecha',
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('asientos_contables');
  await queryInterface.sequelize.query(
    'DROP TYPE IF EXISTS "enum_asientos_contables_estado";'
  );
};
