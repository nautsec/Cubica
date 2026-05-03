import 'dotenv/config';
import app from './app.js';
import { SequelizeUsuarioRepository } from '../../infrastructure/repositories/SequelizeUsuarioRepository.js';
import { SeedUsuarioAdmin } from '../../application/auth/SeedUsuarioAdmin.js';

const PORT = process.env.PORT || 3000;

async function main() {
  const usuarioRepo = new SequelizeUsuarioRepository();
  const seed = new SeedUsuarioAdmin(usuarioRepo);

  try {
    const resultado = await seed.ejecutar();
    if (resultado.created) {
      console.log('[Cubica] Usuario administrador por defecto creado:');
      console.log(`  email: ${resultado.usuario.email}`);
      console.log(`  password: ${resultado.password}`);
    } else {
      console.log('[Cubica] No se creó usuario por defecto: usuarios existentes.');
    }
  } catch (error) {
    console.error('[Cubica] Error al inicializar el usuario por defecto:', error);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`[Cubica] Servidor corriendo en http://localhost:${PORT}`);
  });
}

main();
