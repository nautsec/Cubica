import { DataTypes } from 'sequelize';

export async function up(queryInterface) {
  await queryInterface.createTable('ordenes_compra', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    numero: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    proveedor_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'proveedores', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    fecha_emision: { type: DataTypes.DATEONLY, allowNull: false },
    fecha_entrega_esperada: { type: DataTypes.DATEONLY, allowNull: true },
    estado: {
      type: DataTypes.ENUM('borrador', 'enviada', 'recibida_parcial', 'recibida', 'anulada'),
      allowNull: false,
      defaultValue: 'borrador',
    },
    descripcion: { type: DataTypes.TEXT, allowNull: true },
    proyecto_id: { type: DataTypes.INTEGER, allowNull: true },
    notas: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.addIndex('ordenes_compra', ['proveedor_id'], { name: 'ordenes_compra_proveedor_idx' });
  await queryInterface.addIndex('ordenes_compra', ['estado'], { name: 'ordenes_compra_estado_idx' });
  await queryInterface.addIndex('ordenes_compra', ['fecha_emision'], { name: 'ordenes_compra_fecha_idx' });
}

export async function down(queryInterface) {
  await queryInterface.dropTable('ordenes_compra');
}
