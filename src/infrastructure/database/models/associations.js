/**
 * Configura las asociaciones Sequelize entre modelos del sistema.
 * Debe importarse antes de realizar cualquier JOIN entre estos modelos.
 */
import AsientoContableModel from './AsientoContableModel.js';
import LineaAsientoModel from './LineaAsientoModel.js';
import CuentaContableModel from './CuentaContableModel.js';
import ProyectoModel from './ProyectoModel.js';
import TareaModel from './TareaModel.js';
import GastoModel from './GastoModel.js';

AsientoContableModel.hasMany(LineaAsientoModel, {
  foreignKey: 'asientoId',
  as: 'lineas',
  onDelete: 'CASCADE',
});

LineaAsientoModel.belongsTo(AsientoContableModel, {
  foreignKey: 'asientoId',
  as: 'asiento',
});

LineaAsientoModel.belongsTo(CuentaContableModel, {
  foreignKey: 'cuentaId',
  as: 'cuenta',
});

CuentaContableModel.hasMany(LineaAsientoModel, {
  foreignKey: 'cuentaId',
  as: 'lineas',
});

// ── Proyectos ────────────────────────────────────────────────────────────────
ProyectoModel.hasMany(TareaModel, {
  foreignKey: 'proyectoId',
  as: 'tareas',
  onDelete: 'CASCADE',
});

TareaModel.belongsTo(ProyectoModel, {
  foreignKey: 'proyectoId',
  as: 'proyecto',
});

// ── Proyecto → CuentaContable ────────────────────────────────────────────────
ProyectoModel.belongsTo(CuentaContableModel, {
  foreignKey: 'cuentaContableId',
  as: 'cuentaContable',
  constraints: false, // FK lógica; la columna ya existe en la tabla
});

// ── Gasto → CuentaContable ──────────────────────────────────────────────────
GastoModel.belongsTo(CuentaContableModel, {
  foreignKey: 'cuentaContableId',
  as: 'cuentaContable',
  constraints: false,
});
