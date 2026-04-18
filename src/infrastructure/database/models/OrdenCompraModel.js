import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const OrdenCompraModel = sequelize.define('OrdenCompra', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  numero: { type: DataTypes.INTEGER, allowNull: false, unique: true },
  proveedorId: { type: DataTypes.INTEGER, allowNull: false },
  fechaEmision: { type: DataTypes.DATEONLY, allowNull: false },
  fechaEntregaEsperada: { type: DataTypes.DATEONLY, allowNull: true },
  estado: {
    type: DataTypes.ENUM('borrador', 'enviada', 'recibida_parcial', 'recibida', 'anulada'),
    allowNull: false,
    defaultValue: 'borrador',
  },
  descripcion: { type: DataTypes.TEXT, allowNull: true },
  proyectoId: { type: DataTypes.INTEGER, allowNull: true },
  notas: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'ordenes_compra',
  timestamps: true,
  underscored: true,
});

export default OrdenCompraModel;
