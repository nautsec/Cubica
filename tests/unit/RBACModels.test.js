import sequelize from '../../src/infrastructure/database/connection.js';
import PermisoModel from '../../src/infrastructure/database/models/PermisoModel.js';
import RolModel from '../../src/infrastructure/database/models/RolModel.js';

async function runTest() {
  try {
    if (!PermisoModel) throw new Error('PermisoModel not found');
    if (!RolModel) throw new Error('RolModel not found');
    console.log('Model check passed');
  } catch (error) {
    console.error('Test Failed:', error.message);
    process.exit(1);
  }
}
runTest().catch(console.error);
