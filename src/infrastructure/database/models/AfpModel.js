import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

/**
 * Modelo: AFP (Administradoras de Fondos de Pensiones)
 * Almacena las AFP vigentes en Chile con sus comisiones variables.
 */
const AfpModel = sequelize.define('Afp', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  codigo: { type: DataTypes.STRING(10), allowNull: false, unique: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  cotizacionObligatoria: {
    type: DataTypes.DECIMAL(5, 4),
    allowNull: false,
    defaultValue: 0.1000,
    field: 'cotizacion_obligatoria',
  },
  comision: {
    type: DataTypes.DECIMAL(5, 4),
    allowNull: false,
    defaultValue: 0.0000,
  },
  estado: {
    type: DataTypes.ENUM('activa', 'inactiva'),
    allowNull: false,
    defaultValue: 'activa',
  },
  vigenciaDesde: { type: DataTypes.DATEONLY, allowNull: true, field: 'vigencia_desde' },
  vigenciaHasta: { type: DataTypes.DATEONLY, allowNull: true, field: 'vigencia_hasta' },
}, {
  tableName: 'afp',
  timestamps: true,
  underscored: true,
});

export default AfpModel;
