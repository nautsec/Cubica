import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const PlantillaDocumentoModel = sequelize.define('PlantillaDocumento', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tipo: {
    type: DataTypes.ENUM('factura', 'nota_de_venta', 'presupuesto'),
    allowNull: false,
  },
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  contenidoEjs: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: null,
    field: 'contenido_ejs',
  },
  rutaOdt: {
    type: DataTypes.STRING(500),
    allowNull: true,
    defaultValue: null,
    field: 'ruta_odt',
  },
  esDefault: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: 'es_default',
  },
  activa: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
}, {
  tableName: 'plantillas_documentos',
  timestamps: true,
  underscored: true,
});

export default PlantillaDocumentoModel;
