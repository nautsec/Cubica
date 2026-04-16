import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const MovimientoStockModel = sequelize.define('MovimientoStock', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  productoId: { type: DataTypes.INTEGER, allowNull: false },
  tipo: {
    type: DataTypes.ENUM('entrada', 'salida', 'ajuste'),
    allowNull: false,
  },
  cantidad: { type: DataTypes.DECIMAL(12, 3), allowNull: false },
  stockAnterior: { type: DataTypes.DECIMAL(12, 3), allowNull: false },
  stockResultante: { type: DataTypes.DECIMAL(12, 3), allowNull: false },
  motivo: { type: DataTypes.STRING(200), allowNull: true },
  referencia: { type: DataTypes.STRING(100), allowNull: true },
  proyectoId: { type: DataTypes.INTEGER, allowNull: true },
  gastoId: { type: DataTypes.INTEGER, allowNull: true },
  facturaId: { type: DataTypes.INTEGER, allowNull: true },
}, {
  tableName: 'movimientos_stock',
  timestamps: true,
  underscored: true,
});

export default MovimientoStockModel;
