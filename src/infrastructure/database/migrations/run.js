/**
 * Migration Runner — Cúbica ERP
 * Ejecuta migraciones ESM en orden cronológico (por nombre de archivo).
 *
 * Uso:
 *   node src/infrastructure/database/migrations/run.js up    → aplica pendientes
 *   node src/infrastructure/database/migrations/run.js down  → revierte la última
 *   node src/infrastructure/database/migrations/run.js status → muestra estado
 */
import 'dotenv/config';
import { readdir } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DataTypes, QueryTypes } from 'sequelize';
import sequelize from '../connection.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_TABLE = 'sequelize_meta';

// Asegurar que la tabla de control exista
async function ensureMetaTable(qi) {
  await qi.createTable(MIGRATIONS_TABLE, {
    name: { type: DataTypes.STRING(255), primaryKey: true, allowNull: false },
    applied_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  }, { ifNotExists: true });
}

async function getApplied() {
  const rows = await sequelize.query(
    `SELECT name FROM "${MIGRATIONS_TABLE}" ORDER BY name ASC`,
    { type: QueryTypes.SELECT }
  );
  return new Set(rows.map((r) => r.name));
}

async function getMigrationFiles() {
  const files = await readdir(__dirname);
  return files
    .filter((f) => f.endsWith('.js') && f !== 'run.js')
    .sort(); // orden cronológico por nombre YYYYMMDD_HHMMSS_...
}

async function runUp() {
  const qi = sequelize.getQueryInterface();
  await ensureMetaTable(qi);
  const applied = await getApplied();
  const files = await getMigrationFiles();
  const pending = files.filter((f) => !applied.has(f));

  if (pending.length === 0) {
    console.log('[migrations] Nada pendiente. Base de datos al día.');
    return;
  }

  for (const file of pending) {
    console.log(`[migrations] Aplicando: ${file}`);
    const tx = await sequelize.transaction();
    try {
      const { up } = await import(pathToFileURL(join(__dirname, file)).href);
      await up(qi, sequelize.constructor);
      await sequelize.query(
        `INSERT INTO "${MIGRATIONS_TABLE}" (name, applied_at) VALUES (:name, NOW())`,
        { replacements: { name: file }, type: QueryTypes.INSERT, transaction: tx }
      );
      await tx.commit();
      console.log(`[migrations] ✓ ${file}`);
    } catch (err) {
      await tx.rollback();
      console.error(`[migrations] ❌ Error en ${file}: ${err.message}`);
      throw err;
    }
  }
}

async function runDown() {
  const qi = sequelize.getQueryInterface();
  await ensureMetaTable(qi);
  const applied = await getApplied();
  const appliedList = [...applied].sort().reverse();

  if (appliedList.length === 0) {
    console.log('[migrations] No hay migraciones aplicadas para revertir.');
    return;
  }

  const last = appliedList[0];
  console.log(`[migrations] Revirtiendo: ${last}`);
  const tx = await sequelize.transaction();
  try {
    const { down } = await import(pathToFileURL(join(__dirname, last)).href);
    await down(qi, sequelize.constructor);
    await sequelize.query(
      `DELETE FROM "${MIGRATIONS_TABLE}" WHERE name = :name`,
      { replacements: { name: last }, type: QueryTypes.DELETE, transaction: tx }
    );
    await tx.commit();
    console.log(`[migrations] ✓ Revertida: ${last}`);
  } catch (err) {
    await tx.rollback();
    console.error(`[migrations] ❌ Error revirtiendo ${last}: ${err.message}`);
    throw err;
  }
}

async function runStatus() {
  const qi = sequelize.getQueryInterface();
  await ensureMetaTable(qi);
  const applied = await getApplied();
  const files = await getMigrationFiles();

  console.log('\n[migrations] Estado actual:\n');
  for (const f of files) {
    const mark = applied.has(f) ? '✓ aplicada ' : '○ pendiente';
    console.log(`  ${mark}  ${f}`);
  }
  console.log();
}

// Main
const command = process.argv[2] ?? 'up';
try {
  await sequelize.authenticate();
  if (command === 'up') await runUp();
  else if (command === 'down') await runDown();
  else if (command === 'status') await runStatus();
  else console.error(`[migrations] Comando desconocido: "${command}". Usar: up | down | status`);
} catch (err) {
  console.error('[migrations] Error:', err.message);
  process.exit(1);
} finally {
  await sequelize.close();
}
