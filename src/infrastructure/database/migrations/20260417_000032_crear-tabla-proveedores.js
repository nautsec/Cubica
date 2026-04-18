import { DataTypes } from 'sequelize';

export async function up(queryInterface) {
  await queryInterface.createTable('proveedores', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    rut: { type: DataTypes.STRING(12), allowNull: false, unique: true },
    razon_social: { type: DataTypes.STRING(200), allowNull: false },
    nombre_fantasia: { type: DataTypes.STRING(200), allowNull: true },
    giro: { type: DataTypes.STRING(200), allowNull: true },
    tipo_persona: {
      type: DataTypes.ENUM('persona_natural', 'persona_juridica'),
      allowNull: false,
      defaultValue: 'persona_juridica',
    },
    email: { type: DataTypes.STRING(150), allowNull: true },
    telefono: { type: DataTypes.STRING(30), allowNull: true },
    sitio_web: { type: DataTypes.STRING(200), allowNull: true },
    direccion: { type: DataTypes.STRING(250), allowNull: true },
    comuna: { type: DataTypes.STRING(100), allowNull: true },
    ciudad: { type: DataTypes.STRING(100), allowNull: true },
    region: { type: DataTypes.STRING(100), allowNull: true },
    condicion_pago: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 30 },
    cuenta_contable_id: { type: DataTypes.INTEGER, allowNull: true },
    activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    notas: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.addIndex('proveedores', ['rut'], { unique: true, name: 'proveedores_rut_unique' });
  await queryInterface.addIndex('proveedores', ['activo'], { name: 'proveedores_activo_idx' });
}

export async function down(queryInterface) {
  await queryInterface.dropTable('proveedores');
}
