/**
 * Migración: crear tabla oportunidades
 * Fecha: 2026-04-17
 * Módulo: Clientes / CRM
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.createTable('oportunidades', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    cliente_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'clientes', key: 'id' }, onDelete: 'RESTRICT' },
    titulo: { type: DataTypes.STRING(200), allowNull: false },
    descripcion: { type: DataTypes.TEXT, allowNull: true },
    valor_estimado: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    etapa: {
      type: DataTypes.ENUM('prospecto', 'calificacion', 'propuesta', 'negociacion', 'cerrada_ganada', 'cerrada_perdida'),
      allowNull: false,
      defaultValue: 'prospecto',
    },
    probabilidad: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    fecha_cierre_estimada: { type: DataTypes.DATEONLY, allowNull: true },
    responsable: { type: DataTypes.STRING(150), allowNull: true },
    notas: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.addIndex('oportunidades', ['cliente_id'], { name: 'idx_oportunidades_cliente_id' });
  await queryInterface.addIndex('oportunidades', ['etapa'], { name: 'idx_oportunidades_etapa' });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.dropTable('oportunidades');
};
