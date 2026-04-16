import { QueryTypes } from 'sequelize';
import sequelize from '../connection.js';

export async function up(queryInterface) {
  // 1. Agregar nuevos valores al ENUM (PostgreSQL permite ADD VALUE pero no DROP VALUE)
  await sequelize.query(`ALTER TYPE "enum_usuarios_rol" ADD VALUE IF NOT EXISTS 'administracion'`);
  await sequelize.query(`ALTER TYPE "enum_usuarios_rol" ADD VALUE IF NOT EXISTS 'comercial'`);
  await sequelize.query(`ALTER TYPE "enum_usuarios_rol" ADD VALUE IF NOT EXISTS 'bodega'`);
  await sequelize.query(`ALTER TYPE "enum_usuarios_rol" ADD VALUE IF NOT EXISTS 'operaciones'`);

  // 2. Migrar datos existentes a los nuevos roles
  await sequelize.query(`UPDATE usuarios SET rol = 'administracion' WHERE rol = 'admin'`);
  await sequelize.query(`UPDATE usuarios SET rol = 'operaciones' WHERE rol = 'operador'`);
  // 'contador' se mantiene igual

  // 3. Reemplazar la columna con un tipo nuevo sin los valores viejos
  await sequelize.query(`
    ALTER TABLE usuarios
      ALTER COLUMN rol DROP DEFAULT
  `);
  await sequelize.query(`
    ALTER TABLE usuarios
      ALTER COLUMN rol TYPE VARCHAR(30)
  `);
  await sequelize.query(`DROP TYPE "enum_usuarios_rol"`);
  await sequelize.query(`
    CREATE TYPE "enum_usuarios_rol" AS ENUM (
      'administracion',
      'contador',
      'comercial',
      'bodega',
      'operaciones'
    )
  `);
  await sequelize.query(`
    ALTER TABLE usuarios
      ALTER COLUMN rol TYPE "enum_usuarios_rol" USING rol::"enum_usuarios_rol"
  `);
  await sequelize.query(`
    ALTER TABLE usuarios
      ALTER COLUMN rol SET DEFAULT 'operaciones'
  `);
}

export async function down(queryInterface) {
  // Restaurar ENUM original
  await sequelize.query(`ALTER TABLE usuarios ALTER COLUMN rol DROP DEFAULT`);
  await sequelize.query(`ALTER TABLE usuarios ALTER COLUMN rol TYPE VARCHAR(30)`);
  await sequelize.query(`DROP TYPE "enum_usuarios_rol"`);
  await sequelize.query(`
    CREATE TYPE "enum_usuarios_rol" AS ENUM ('admin', 'contador', 'operador')
  `);
  await sequelize.query(`UPDATE usuarios SET rol = 'admin' WHERE rol = 'administracion'`);
  await sequelize.query(`UPDATE usuarios SET rol = 'operador' WHERE rol IN ('comercial','bodega','operaciones')`);
  await sequelize.query(`
    ALTER TABLE usuarios
      ALTER COLUMN rol TYPE "enum_usuarios_rol" USING rol::"enum_usuarios_rol"
  `);
  await sequelize.query(`ALTER TABLE usuarios ALTER COLUMN rol SET DEFAULT 'operador'`);
}
