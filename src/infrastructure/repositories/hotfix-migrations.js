// HOTFIX TEMPORAL - Eliminar después de ejecutar migraciones
// Este archivo deshabilita los includes de AFP/Isapre si las migraciones no están ejecutadas

import EmpleadoModel from '../database/models/EmpleadoModel.js';

let migrationsExecuted = null;

export async function checkAfpIsapreMigrations() {
  if (migrationsExecuted !== null) return migrationsExecuted;
  
  try {
    // Intentar hacer una query simple para ver si las columnas existen
    await EmpleadoModel.findOne({
      attributes: ['id', 'afp_id', 'tipo_prevision', 'isapre_id'],
      limit: 1,
    });
    migrationsExecuted = true;
    return true;
  } catch (error) {
    // Si falla, las columnas no existen
    console.warn('[HOTFIX] AFP/Isapre migrations not executed yet. Includes disabled.');
    migrationsExecuted = false;
    return false;
  }
}

export function getEmpleadoIncludes() {
  // Si las migraciones no están ejecutadas, retornar array vacío
  if (migrationsExecuted === false) {
    return [];
  }
  
  // Si están ejecutadas, retornar los includes
  import AfpModel from '../database/models/AfpModel.js';
  import IsapreModel from '../database/models/IsapreModel.js';
  
  return [
    { model: AfpModel, as: 'afpRelacion', required: false },
    { model: IsapreModel, as: 'isapreRelacion', required: false },
  ];
}
