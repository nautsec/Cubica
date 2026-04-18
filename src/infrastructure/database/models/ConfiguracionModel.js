import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const ConfiguracionModel = sequelize.define('Configuracion', {
  clave: { type: DataTypes.STRING(100), primaryKey: true, allowNull: false },
  valor: { type: DataTypes.TEXT, allowNull: false },
  descripcion: { type: DataTypes.STRING(300), allowNull: true, defaultValue: null },
}, {
  tableName: 'configuracion',
  timestamps: true,
  underscored: true,
});

export default ConfiguracionModel;
