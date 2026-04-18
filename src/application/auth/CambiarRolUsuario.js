/**
 * Caso de uso: CambiarRolUsuario
 * Cambia el rol de un usuario existente con las siguientes reglas:
 *   - El rol debe ser uno de los roles válidos del sistema.
 *   - No se puede degradar al último administrador activo.
 */
import { ROLES } from '../../domain/auth/Rol.js';

export class CambiarRolUsuario {
  /** @param {import('../../domain/auth/IUsuarioRepository.js').IUsuarioRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {number} usuarioId
   * @param {string} nuevoRol
   * @returns {Promise<{ ok: boolean, errores: string[] }>}
   */
  async ejecutar(usuarioId, nuevoRol) {
    const errores = [];
    const rolesValidos = Object.values(ROLES);

    if (!rolesValidos.includes(nuevoRol)) {
      errores.push(`Rol no válido: "${nuevoRol}". Opciones: ${rolesValidos.join(', ')}`);
      return { ok: false, errores };
    }

    const usuario = await this.repo.buscarPorId(usuarioId);
    if (!usuario) {
      errores.push('Usuario no encontrado.');
      return { ok: false, errores };
    }

    // Protección: no degradar al último administrador activo
    if (usuario.rol === ROLES.ADMINISTRACION && nuevoRol !== ROLES.ADMINISTRACION) {
      const todos = await this.repo.listar();
      const adminsActivos = todos.filter(
        (u) => u.rol === ROLES.ADMINISTRACION && u.activo && u.id !== usuarioId,
      );

      if (adminsActivos.length === 0) {
        errores.push('No se puede cambiar el rol del único administrador activo del sistema.');
        return { ok: false, errores };
      }
    }

    usuario.rol = nuevoRol;
    await this.repo.guardar(usuario);

    return { ok: true, errores: [] };
  }
}
