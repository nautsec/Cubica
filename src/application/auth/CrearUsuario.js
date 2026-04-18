import { Usuario } from '../../domain/auth/Usuario.js';
import { hashPassword } from './Login.js';

/**
 * Crea un nuevo usuario con contraseña hasheada.
 * @param {import('../../domain/auth/IUsuarioRepository.js').IUsuarioRepository} usuarioRepo
 */
export class CrearUsuario {
  constructor(usuarioRepo) {
    this.usuarioRepo = usuarioRepo;
  }

  /**
   * @param {{ nombre: string, email: string, password: string, rol?: string }} dto
   */
  async ejecutar({ nombre, email, password, rol }) {
    if (!nombre || !email || !password) {
      throw new Error('Nombre, email y contraseña son requeridos.');
    }
    if (password.length < 8) {
      throw new Error('La contraseña debe tener al menos 8 caracteres.');
    }

    const existente = await this.usuarioRepo.buscarPorEmail(email);
    if (existente) throw new Error(`El email ${email} ya está registrado.`);

    const passwordHash = await hashPassword(password);
    const usuario = new Usuario({ nombre, email, passwordHash, rol: rol ?? 'operaciones' });
    await this.usuarioRepo.guardar(usuario);
    return usuario;
  }
}
