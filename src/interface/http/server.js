import 'dotenv/config';
import app from './app.js';
import { SequelizeUsuarioRepository } from '../../infrastructure/repositories/SequelizeUsuarioRepository.js';
import { SeedUsuarioAdmin } from '../../application/auth/SeedUsuarioAdmin.js';

const PORT = process.env.PORT || 3000;

async function main() {
  if (process.env.SEED_DEFAULT_ADMIN === 'true') {
    const usuarioRepo = new SequelizeUsuarioRepository();
    const seed = new SeedUsuarioAdmin(usuarioRepo);

    try {
      const resultado = await seed.ejecutar();
      if (resultado.created) {
        console.log('[Cubica] Usuario administrador inicial creado.');
        console.log(`  email: ${resultado.usuario.email}`);
        console.log(`  rol: ${resultado.usuario.rol}`);
      } else {
        console.log('[Cubica] Seed de usuario omitido: ya existen usuarios.');
      }
    } catch (error) {
      console.error('[Cubica] Error al inicializar el usuario administrador:', error);
      process.exit(1);
    }
  }

  app.listen(PORT, () => {
    console.log(`[Cubica] Servidor corriendo en http://localhost:${PORT}`);
  });
}

main();
