import { DataTypes } from 'sequelize';

/**
 * Migración: crear tablas productos y movimientos_stock
 * Inventario — Cúbica ERP
 */
export async function up(queryInterface) {
  await queryInterface.createTable('productos', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    codigo: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    nombre: { type: DataTypes.STRING(200), allowNull: false },
    descripcion: { type: DataTypes.TEXT, allowNull: true },
    unidad: {
      type: DataTypes.ENUM('unidad', 'kg', 'lt', 'm', 'm2', 'caja', 'otro'),
      allowNull: false,
      defaultValue: 'unidad',
    },
    categoria: { type: DataTypes.STRING(100), allowNull: true },
    precio_compra: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    precio_venta: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    stock_actual: { type: DataTypes.DECIMAL(12, 3), allowNull: false, defaultValue: 0 },
    stock_minimo: { type: DataTypes.DECIMAL(12, 3), allowNull: false, defaultValue: 0 },
    activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.addIndex('productos', ['categoria'], { name: 'productos_categoria_idx' });
  await queryInterface.addIndex('productos', ['activo'], { name: 'productos_activo_idx' });

  await queryInterface.createTable('movimientos_stock', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    producto_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'productos', key: 'id' }, onDelete: 'RESTRICT' },
    tipo: {
      type: DataTypes.ENUM('entrada', 'salida', 'ajuste'),
      allowNull: false,
    },
    cantidad: { type: DataTypes.DECIMAL(12, 3), allowNull: false },
    stock_anterior: { type: DataTypes.DECIMAL(12, 3), allowNull: false },
    stock_resultante: { type: DataTypes.DECIMAL(12, 3), allowNull: false },
    motivo: { type: DataTypes.STRING(200), allowNull: true },
    referencia: { type: DataTypes.STRING(100), allowNull: true },
    proyecto_id: { type: DataTypes.INTEGER, allowNull: true },
    gasto_id: { type: DataTypes.INTEGER, allowNull: true },
    factura_id: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.addIndex('movimientos_stock', ['producto_id'], { name: 'mov_stock_producto_idx' });
  await queryInterface.addIndex('movimientos_stock', ['tipo'], { name: 'mov_stock_tipo_idx' });
  await queryInterface.addIndex('movimientos_stock', ['created_at'], { name: 'mov_stock_fecha_idx' });
}

export async function down(queryInterface) {
  await queryInterface.dropTable('movimientos_stock');
  await queryInterface.dropTable('productos');
  await queryInterface.sequelize.query(`DROP TYPE IF EXISTS "enum_movimientos_stock_tipo";`);
  await queryInterface.sequelize.query(`DROP TYPE IF EXISTS "enum_productos_unidad";`);
}
