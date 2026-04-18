/** @param {import('sequelize').QueryInterface} queryInterface */
export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('activos_fijos', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    nombre: { type: Sequelize.STRING(200), allowNull: false },
    descripcion: { type: Sequelize.TEXT, allowNull: true },
    categoria: { type: Sequelize.STRING(100), allowNull: true },
    valor_compra: { type: Sequelize.BIGINT, allowNull: false },
    valor_residual: { type: Sequelize.BIGINT, allowNull: false, defaultValue: 0 },
    fecha_adquisicion: { type: Sequelize.DATEONLY, allowNull: false },
    vida_util_meses: { type: Sequelize.INTEGER, allowNull: false },
    metodo_depreciacion: {
      type: Sequelize.ENUM('lineal', 'acelerada'),
      allowNull: false,
      defaultValue: 'lineal',
    },
    depreciacion_acumulada: { type: Sequelize.BIGINT, allowNull: false, defaultValue: 0 },
    activo: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
    created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
  });
}

/** @param {import('sequelize').QueryInterface} queryInterface */
export async function down(queryInterface) {
  await queryInterface.dropTable('activos_fijos');
  await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_activos_fijos_metodo_depreciacion"');
}
