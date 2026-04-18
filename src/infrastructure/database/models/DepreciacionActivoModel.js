import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const DepreciacionActivoModel = sequelize.define('DepreciacionActivo', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  activoId: { type: DataTypes.INTEGER, allowNull: false },
  periodo: { type: DataTypes.STRING(7), allowNull: false },  // YYYY-MM
  cuota: { type: DataTypes.BIGINT, allowNull: false },
  metodo: {
    type: DataTypes.ENUM('lineal', 'acelerada'),
    allowNull: false,
    defaultValue: 'lineal',
  },
  asientoId: { type: DataTypes.INTEGER, allowNull: true },
}, {
  tableName: 'depreciaciones_activo',
  timestamps: true,
  underscored: true,
  indexes: [
    { unique: true, fields: ['activo_id', 'periodo'], name: 'unique_depreciacion_activo_periodo' },
  ],
});

export default DepreciacionActivoModel;
