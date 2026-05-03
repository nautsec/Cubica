/**
 * Migración: Adaptar tabla gastos al formato RCV SII de 27 columnas
 * Fecha: 2026-05-03
 * Módulo: Gastos / Compras
 *
 * Agrega campos del RCV actual del SII:
 *   - fecha_recepcion: Fecha de recepción del documento en el SII
 *   - tipo_compra: Tipo de compra (Del Giro, Importación, etc.)
 *   - iva_no_recuperable: IVA que no se puede recuperar (crédito fiscal)
 *
 * Estos campos permiten mapear correctamente el formato actual del SII
 * que entrega 27 columnas en lugar de las ~9 del formato antiguo.
 */
import { DataTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  // Agregar campos nuevos a la tabla gastos
  await queryInterface.addColumn('gastos', 'fecha_recepcion', {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Fecha y hora de recepción del documento en el SII (del RCV)',
  });

  await queryInterface.addColumn('gastos', 'tipo_compra', {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Tipo de compra: "Del Giro", "Importación", "Servicios", etc.',
  });

  await queryInterface.addColumn('gastos', 'iva_no_recuperable', {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Monto de IVA no recuperable (no genera crédito fiscal)',
  });

  // Actualizar origen para incluir el nuevo valor 'sii_rcv' (si falta en ENUM)
  // Nota: Sequelize maneja ENUMs con cuidado. Si el ENUM ya existe, esta línea
  // no hace nada. Si se necesita agregar un nuevo valor, usar queryInterface.sequelize.query()
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.removeColumn('gastos', 'fecha_recepcion');
  await queryInterface.removeColumn('gastos', 'tipo_compra');
  await queryInterface.removeColumn('gastos', 'iva_no_recuperable');
};
