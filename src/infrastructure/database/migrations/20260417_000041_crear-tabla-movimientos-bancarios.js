/**
 * Migración: crear tabla movimientos_bancarios
 * Fecha: 2026-04-17
 * Módulo: Banco / Tesorería
 *
 * Almacena los movimientos importados desde la cartola bancaria (BCI u otros).
 * Permite conciliar cada movimiento contra una factura emitida (abono) o un gasto (cargo).
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.createTable('movimientos_bancarios', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    fecha: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      comment: 'Fecha del movimiento según la cartola',
    },
    descripcion: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    cargo: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: 'Monto que salió de la cuenta (CLP sin decimales)',
    },
    abono: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: 'Monto que entró a la cuenta (CLP sin decimales)',
    },
    saldo: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: 'Saldo de la cuenta tras el movimiento',
    },
    tipo: {
      type: DataTypes.ENUM('cargo', 'abono'),
      allowNull: false,
      comment: 'cargo = salida de dinero, abono = entrada de dinero',
    },
    conciliado: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    factura_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'facturas', key: 'id' },
      onDelete: 'SET NULL',
      comment: 'Factura emitida relacionada (para abonos / cobros)',
    },
    gasto_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'gastos', key: 'id' },
      onDelete: 'SET NULL',
      comment: 'Gasto registrado relacionado (para cargos / pagos)',
    },
    notas: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    origen: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'csv_bci',
      comment: 'Fuente de importación: csv_bci, csv_banco_estado, etc.',
    },
    periodo: {
      type: DataTypes.STRING(6),
      allowNull: true,
      comment: 'AAAAMM del período importado',
    },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  });

  await queryInterface.addIndex('movimientos_bancarios', ['fecha'], { name: 'idx_mov_bancarios_fecha' });
  await queryInterface.addIndex('movimientos_bancarios', ['conciliado'], { name: 'idx_mov_bancarios_conciliado' });
  await queryInterface.addIndex('movimientos_bancarios', ['periodo'], { name: 'idx_mov_bancarios_periodo' });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('movimientos_bancarios');
};
