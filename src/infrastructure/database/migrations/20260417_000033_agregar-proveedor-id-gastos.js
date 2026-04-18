import { DataTypes } from 'sequelize';

export async function up(queryInterface) {
  await queryInterface.addColumn('gastos', 'proveedor_id', {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'proveedores', key: 'id' },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
  });

  await queryInterface.addIndex('gastos', ['proveedor_id'], { name: 'gastos_proveedor_id_idx' });
}

export async function down(queryInterface) {
  await queryInterface.removeIndex('gastos', 'gastos_proveedor_id_idx');
  await queryInterface.removeColumn('gastos', 'proveedor_id');
}
