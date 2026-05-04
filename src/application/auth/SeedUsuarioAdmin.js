import { CrearUsuario } from './CrearUsuario.js';

export class SeedUsuarioAdmin {
  constructor(usuarioRepo) {
    this.usuarioRepo = usuarioRepo;
  }

  async ejecutar() {
    const usuariosExistentes = await this.usuarioRepo.listar();
    if (usuariosExistentes.length > 0) {
      return { created: false, message: 'Ya existe al menos un usuario registrado.' };
    }

    const nombre = process.env.DEFAULT_ADMIN_NAME?.trim() || 'Administrador';
    const email = process.env.DEFAULT_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.DEFAULT_ADMIN_PASSWORD;
    const rol = process.env.DEFAULT_ADMIN_ROLE ?? 'administracion';

    if (!email) {
      throw new Error('DEFAULT_ADMIN_EMAIL es obligatorio cuando SEED_DEFAULT_ADMIN=true.');
    }

    if (!password || password.length < 8) {
      throw new Error('DEFAULT_ADMIN_PASSWORD es obligatorio y debe tener al menos 8 caracteres.');
    }

    const crearUsuario = new CrearUsuario(this.usuarioRepo);
    const usuario = await crearUsuario.ejecutar({ nombre, email, password, rol });

    return {
      created: true,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    };
  }
}
