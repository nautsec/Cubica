import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const SALT_ROUNDS = 12;

/**
 * Login con email + contraseña. Devuelve JWT firmado.
 * @param {import('../../domain/auth/IUsuarioRepository.js').IUsuarioRepository} usuarioRepo
 */
export class Login {
  constructor(usuarioRepo) {
    this.usuarioRepo = usuarioRepo;
  }

  /**
   * @param {{ email: string, password: string }} dto
   * @returns {Promise<{ token: string, usuario: { id, nombre, email, rol } }>}
   */
  async ejecutar({ email, password }) {
    if (!email || !password) {
      throw new Error('Email y contraseña son requeridos.');
    }

    const usuario = await this.usuarioRepo.buscarPorEmail(email);

    // Mensaje genérico para no revelar si el email existe (OWASP A07)
    const ERROR_CREDENCIALES = 'Credenciales incorrectas.';

    if (!usuario) throw new Error(ERROR_CREDENCIALES);
    if (!usuario.estaActivo()) throw new Error('Cuenta desactivada. Contacte al administrador.');

    const passwordValida = await bcrypt.compare(password, usuario.passwordHash);
    if (!passwordValida) throw new Error(ERROR_CREDENCIALES);

    usuario.registrarAcceso();
    await this.usuarioRepo.guardar(usuario);

    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET no configurado en variables de entorno.');

    const token = jwt.sign(
      {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        esSuperAdmin: usuario.esSuperAdmin,
        permisos: usuario.permisosRbac,
      },
      secret,
      { expiresIn: process.env.JWT_EXPIRES_IN ?? '8h' },
    );

    return {
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        esSuperAdmin: usuario.esSuperAdmin,
        permisos: usuario.permisosRbac,
      },
    };
  }
}

/**
 * Genera el hash de una contraseña (usado en CrearUsuario y cambio de contraseña).
 * @param {string} password
 * @returns {Promise<string>}
 */
export const hashPassword = (password) => bcrypt.hash(password, SALT_ROUNDS);
