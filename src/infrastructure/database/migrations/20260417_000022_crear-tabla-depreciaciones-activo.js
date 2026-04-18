/** @param {import('sequelize').QueryInterface} queryInterface */
export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('depreciaciones_activo', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    activo_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: 'activos_fijos', key: 'id' },
      onDelete: 'CASCADE',
    },
    periodo: { type: Sequelize.STRING(7), allowNull: false },
    cuota: { type: Sequelize.BIGINT, allowNull: false },
    metodo: {
      type: Sequelize.ENUM('lineal', 'acelerada'),
      allowNull: false,
      defaultValue: 'lineal',
    },
    asiento_id: { type: Sequelize.INTEGER, allowNull: true },
    created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
  });

  await queryInterface.addIndex('depreciaciones_activo', ['activo_id', 'periodo'], {
    unique: true,
    name: 'unique_depreciacion_activo_periodo',
  });
}

/** @param {import('sequelize').QueryInterface} queryInterface */
export async function down(queryInterface) {
  await queryInterface.dropTable('depreciaciones_activo');
  await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_depreciaciones_activo_metodo"');
}
