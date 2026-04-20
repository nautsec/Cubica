import { DataTypes } from 'sequelize';

/**
 * Migración 000044 — Crear tabla AFP
 * Almacena las Administradoras de Fondos de Pensiones con sus comisiones variables.
 * Normativa DT Chile: cotización obligatoria 10% + comisión variable por AFP.
 */
export async function up(queryInterface) {
  await queryInterface.createTable('afp', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    codigo: { type: DataTypes.STRING(10), allowNull: false, unique: true }, // ej: 'CAPITAL'
    nombre: { type: DataTypes.STRING(100), allowNull: false, unique: true }, // ej: 'AFP Capital'
    cotizacion_obligatoria: {
      type: DataTypes.DECIMAL(5, 4),
      allowNull: false,
      defaultValue: 0.1000,
      comment: 'Cotización obligatoria (10% = 0.1000)',
    },
    comision: {
      type: DataTypes.DECIMAL(5, 4),
      allowNull: false,
      defaultValue: 0.0000,
      comment: 'Comisión variable de la AFP (ej: 1.44% = 0.0144)',
    },
    estado: {
      type: DataTypes.ENUM('activa', 'inactiva'),
      allowNull: false,
      defaultValue: 'activa',
    },
    vigencia_desde: { type: DataTypes.DATEONLY, allowNull: true },
    vigencia_hasta: { type: DataTypes.DATEONLY, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.addIndex('afp', ['codigo'], { unique: true, name: 'afp_codigo_unique' });
  await queryInterface.addIndex('afp', ['estado'], { name: 'afp_estado_idx' });

  // Insertar AFP vigentes en Chile (2026)
  await queryInterface.bulkInsert('afp', [
    { codigo: 'CAPITAL', nombre: 'AFP Capital', cotizacion_obligatoria: 0.1000, comision: 0.0136, estado: 'activa', vigencia_desde: '2026-01-01', created_at: new Date(), updated_at: new Date() },
    { codigo: 'CUPRUM', nombre: 'AFP Cuprum', cotizacion_obligatoria: 0.1000, comision: 0.0144, estado: 'activa', vigencia_desde: '2026-01-01', created_at: new Date(), updated_at: new Date() },
    { codigo: 'HABITAT', nombre: 'AFP Habitat', cotizacion_obligatoria: 0.1000, comision: 0.0154, estado: 'activa', vigencia_desde: '2026-01-01', created_at: new Date(), updated_at: new Date() },
    { codigo: 'PLANVITAL', nombre: 'AFP PlanVital', cotizacion_obligatoria: 0.1000, comision: 0.0116, estado: 'activa', vigencia_desde: '2026-01-01', created_at: new Date(), updated_at: new Date() },
    { codigo: 'PROVIDA', nombre: 'AFP Provida', cotizacion_obligatoria: 0.1000, comision: 0.0144, estado: 'activa', vigencia_desde: '2026-01-01', created_at: new Date(), updated_at: new Date() },
    { codigo: 'MODELO', nombre: 'AFP Modelo', cotizacion_obligatoria: 0.1000, comision: 0.0058, estado: 'activa', vigencia_desde: '2026-01-01', created_at: new Date(), updated_at: new Date() },
    { codigo: 'UNO', nombre: 'AFP UNO', cotizacion_obligatoria: 0.1000, comision: 0.0069, estado: 'activa', vigencia_desde: '2026-01-01', created_at: new Date(), updated_at: new Date() },
  ]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable('afp');
}
