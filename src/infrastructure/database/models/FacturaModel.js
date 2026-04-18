import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const FacturaModel = sequelize.define('Factura', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  numero: { type: DataTypes.STRING(20), allowNull: false, unique: true },
  clienteId: { type: DataTypes.INTEGER, allowNull: true },  // nullable para boletas "Consumidor Final"
  clienteNombre: { type: DataTypes.STRING(200), allowNull: false },
  items: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
  estado: {
    type: DataTypes.ENUM('pendiente', 'pagado', 'vencido', 'anulado'),
    allowNull: false,
    defaultValue: 'pendiente',
  },
  fechaEmision: { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW },
  fechaVencimiento: { type: DataTypes.DATEONLY, allowNull: false },
  // Campos DTE — SimpleFactura
  tipoDte: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 33 },
  folioDte: { type: DataTypes.INTEGER, allowNull: true },
  rutReceptor: { type: DataTypes.STRING(8), allowNull: true },
  dvReceptor: { type: DataTypes.STRING(1), allowNull: true },
  fechaConsultaDte: { type: DataTypes.DATE, allowNull: true },
  sfTrackId: { type: DataTypes.STRING(50), allowNull: true },
  notas: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'facturas',
  timestamps: true,
  underscored: true,
});

export default FacturaModel;
