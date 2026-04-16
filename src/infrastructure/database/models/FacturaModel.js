import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const FacturaModel = sequelize.define('Factura', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  numero: { type: DataTypes.STRING(20), allowNull: false, unique: true },
  clienteId: { type: DataTypes.INTEGER, allowNull: false },
  clienteNombre: { type: DataTypes.STRING(200), allowNull: false },
  items: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
  estado: {
    type: DataTypes.ENUM('pendiente', 'pagado', 'vencido', 'anulado'),
    allowNull: false,
    defaultValue: 'pendiente',
  },
  fechaEmision: { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW },
  fechaVencimiento: { type: DataTypes.DATEONLY, allowNull: false },
  // Campos DTE SII Chile (OI2004_CEDTE_MDE_1.10)
  tipoDte: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 33 },
  folioDte: { type: DataTypes.INTEGER, allowNull: true },
  rutReceptor: { type: DataTypes.STRING(8), allowNull: true },
  dvReceptor: { type: DataTypes.STRING(1), allowNull: true },
  estadoDte: { type: DataTypes.STRING(3), allowNull: true },
  glosaEstadoDte: { type: DataTypes.STRING(238), allowNull: true },
  errCodeDte: { type: DataTypes.INTEGER, allowNull: true },
  fechaConsultaDte: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: 'facturas',
  timestamps: true,
  underscored: true,
});

export default FacturaModel;
