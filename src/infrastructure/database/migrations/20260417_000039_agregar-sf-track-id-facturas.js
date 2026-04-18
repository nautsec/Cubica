import { DataTypes } from 'sequelize';

export async function up(queryInterface) {
  await queryInterface.addColumn('facturas', 'sf_track_id', {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Track ID devuelto por SimpleFactura al emitir el DTE',
  });
}

export async function down(queryInterface) {
  await queryInterface.removeColumn('facturas', 'sf_track_id');
}
