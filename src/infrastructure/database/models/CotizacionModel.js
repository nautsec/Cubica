import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const CotizacionModel = sequelize.define('Cotizacion', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  numero: { type: DataTypes.STRING(20), allowNull: false, unique: true },
  clienteId: { type: DataTypes.INTEGER, allowNull: false },
  oportunidadId: { type: DataTypes.INTEGER, allowNull: true },
  fecha: { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW },
  fechaVencimiento: { type: DataTypes.DATEONLY, allowNull: true },
  estado: {
    type: DataTypes.ENUM('borrador', 'enviada', 'aceptada', 'rechazada', 'convertida'),
    allowNull: false,
    defaultValue: 'borrador',
  },
  subtotal: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  iva: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  total: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  notas: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'cotizaciones',
  timestamps: true,
  underscored: true,
});

export default CotizacionModel;
