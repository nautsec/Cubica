/**
 * Migración: adaptar tabla clientes al estándar SII Chile
 * Fecha: 2026-04-15
 * Módulo: Clientes
 *
 * Cambios:
 *  - Renombrar columna rfc → rut (RUT chileno, máx 12 chars: XX.XXX.XXX-X)
 *  - Cambiar ENUM tipo: persona_fisica/persona_moral → persona_natural/persona_juridica
 *  - Agregar columna giro (TEXT nullable) — actividad económica
 *  - Agregar columna comuna (STRING 100 nullable)
 */
import { DataTypes, QueryTypes } from 'sequelize';

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  const { sequelize } = queryInterface;

  // 1. Renombrar rfc → rut y ajustar longitud a 12
  await sequelize.query('ALTER TABLE clientes RENAME COLUMN rfc TO rut;', { type: QueryTypes.RAW });
  await sequelize.query('ALTER TABLE clientes ALTER COLUMN rut TYPE VARCHAR(12);', { type: QueryTypes.RAW });

  // 2. Cambiar ENUM tipo: persona_fisica/persona_moral → persona_natural/persona_juridica
  // En PostgreSQL no se puede modificar un ENUM directamente, se recrea.
  await sequelize.query(`
    CREATE TYPE enum_clientes_tipo_new AS ENUM ('persona_natural', 'persona_juridica');
  `, { type: QueryTypes.RAW });

  await sequelize.query(`
    ALTER TABLE clientes
      ADD COLUMN tipo_new enum_clientes_tipo_new
        DEFAULT 'persona_juridica'
        NOT NULL;
  `, { type: QueryTypes.RAW });

  await sequelize.query(`
    UPDATE clientes SET tipo_new =
      CASE tipo::text
        WHEN 'persona_fisica'  THEN 'persona_natural'::enum_clientes_tipo_new
        WHEN 'persona_moral'   THEN 'persona_juridica'::enum_clientes_tipo_new
        ELSE 'persona_juridica'::enum_clientes_tipo_new
      END;
  `, { type: QueryTypes.RAW });

  await sequelize.query('ALTER TABLE clientes DROP COLUMN tipo;', { type: QueryTypes.RAW });
  await sequelize.query('ALTER TABLE clientes RENAME COLUMN tipo_new TO tipo;', { type: QueryTypes.RAW });
  await sequelize.query('DROP TYPE IF EXISTS "enum_clientes_tipo";', { type: QueryTypes.RAW });
  await sequelize.query('ALTER TYPE enum_clientes_tipo_new RENAME TO "enum_clientes_tipo";', { type: QueryTypes.RAW });

  // 3. Actualizar índice de rfc → rut si existe
  try {
    await sequelize.query('DROP INDEX IF EXISTS idx_clientes_rfc;', { type: QueryTypes.RAW });
  } catch (_) { /* ignorar si no existe */ }
  await queryInterface.addIndex('clientes', ['rut'], { name: 'idx_clientes_rut', unique: true });

  // 4. Agregar columna giro
  await queryInterface.addColumn('clientes', 'giro', {
    type: DataTypes.TEXT,
    allowNull: true,
  });

  // 5. Agregar columna comuna
  await queryInterface.addColumn('clientes', 'comuna', {
    type: DataTypes.STRING(100),
    allowNull: true,
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  const { sequelize } = queryInterface;

  // Revertir en orden inverso
  await queryInterface.removeColumn('clientes', 'comuna');
  await queryInterface.removeColumn('clientes', 'giro');

  await sequelize.query('DROP INDEX IF EXISTS idx_clientes_rut;', { type: QueryTypes.RAW });

  // Revertir ENUM
  await sequelize.query(`
    CREATE TYPE enum_clientes_tipo_old AS ENUM ('persona_fisica', 'persona_moral');
  `, { type: QueryTypes.RAW });
  await sequelize.query(`
    ALTER TABLE clientes ADD COLUMN tipo_old enum_clientes_tipo_old DEFAULT 'persona_moral' NOT NULL;
  `, { type: QueryTypes.RAW });
  await sequelize.query(`
    UPDATE clientes SET tipo_old =
      CASE tipo::text
        WHEN 'persona_natural'   THEN 'persona_fisica'::enum_clientes_tipo_old
        WHEN 'persona_juridica'  THEN 'persona_moral'::enum_clientes_tipo_old
        ELSE 'persona_moral'::enum_clientes_tipo_old
      END;
  `, { type: QueryTypes.RAW });
  await sequelize.query('ALTER TABLE clientes DROP COLUMN tipo;', { type: QueryTypes.RAW });
  await sequelize.query('ALTER TABLE clientes RENAME COLUMN tipo_old TO tipo;', { type: QueryTypes.RAW });
  await sequelize.query('DROP TYPE IF EXISTS "enum_clientes_tipo";', { type: QueryTypes.RAW });
  await sequelize.query('ALTER TYPE enum_clientes_tipo_old RENAME TO "enum_clientes_tipo";', { type: QueryTypes.RAW });

  // Revertir rut → rfc
  await sequelize.query('ALTER TABLE clientes RENAME COLUMN rut TO rfc;', { type: QueryTypes.RAW });
  await sequelize.query('ALTER TABLE clientes ALTER COLUMN rfc TYPE VARCHAR(13);', { type: QueryTypes.RAW });
};
