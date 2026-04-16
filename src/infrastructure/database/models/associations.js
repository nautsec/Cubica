/**
 * Configura las asociaciones Sequelize entre los modelos de contabilidad.
 * Debe importarse antes de realizar cualquier JOIN entre estos modelos.
 */
import AsientoContableModel from './AsientoContableModel.js';
import LineaAsientoModel from './LineaAsientoModel.js';
import CuentaContableModel from './CuentaContableModel.js';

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
