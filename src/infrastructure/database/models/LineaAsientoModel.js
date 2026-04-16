import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const LineaAsientoModel = sequelize.define('LineaAsiento', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  asientoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'asientos_contables', key: 'id' },
    onDelete: 'CASCADE',
  },
  cuentaId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'cuentas_contables', key: 'id' },
  },
  debe: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
  haber: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
}, {
  tableName: 'lineas_asiento',
  timestamps: false,
  underscored: true,
});

export default LineaAsientoModel;
