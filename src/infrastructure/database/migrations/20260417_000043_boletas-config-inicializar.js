/**
 * Migración: inicializar claves de configuración para Boletas Electrónicas
 * Fecha: 2026-04-17
 * Módulo: Boletas Electrónicas (DTE tipo 39 — SII Chile)
 *
 * Agrega el prefijo y el correlativo para la numeración de boletas,
 * independiente del correlativo de facturas.
 */

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.bulkInsert('configuracion', [
    {
      clave: 'boleta_prefijo',
      valor: 'B',
      descripcion: 'Prefijo para el número correlativo de boletas electrónicas',
      created_at: new Date(),
      updated_at: new Date(),
    },
    {
      clave: 'boleta_siguiente_numero',
      valor: '1',
      descripcion: 'Siguiente número correlativo para boletas electrónicas',
      created_at: new Date(),
      updated_at: new Date(),
    },
  ]);
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.bulkDelete('configuracion', {
    clave: ['boleta_prefijo', 'boleta_siguiente_numero'],
  });
};
