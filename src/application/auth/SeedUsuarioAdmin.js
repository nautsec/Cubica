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

    const nombre = process.env.DEFAULT_ADMIN_NAME ?? 'Administrador';
    const email = process.env.DEFAULT_ADMIN_EMAIL ?? 'admin@cubica.local';
    const password = process.env.DEFAULT_ADMIN_PASSWORD ?? 'Cubica123!';
    const rol = process.env.DEFAULT_ADMIN_ROLE ?? 'administracion';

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
      password,
    };
  }
}
