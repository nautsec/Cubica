import { DataTypes } from 'sequelize';

export async function up(queryInterface) {
  await queryInterface.createTable('lineas_orden_compra', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    orden_compra_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'ordenes_compra', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    descripcion: { type: DataTypes.STRING(500), allowNull: false },
    cantidad: { type: DataTypes.DECIMAL(10, 3), allowNull: false, defaultValue: 1 },
    precio_unitario: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    producto_id: { type: DataTypes.INTEGER, allowNull: true },
  });

  await queryInterface.addIndex('lineas_orden_compra', ['orden_compra_id'], {
    name: 'lineas_orden_compra_orden_idx',
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable('lineas_orden_compra');
}
