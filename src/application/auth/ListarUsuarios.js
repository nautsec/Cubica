/**
 * Caso de uso: ListarUsuarios
 * Retorna todos los usuarios del sistema sin exponer hashes de contraseña.
 */
export class ListarUsuarios {
  /** @param {import('../../domain/auth/IUsuarioRepository.js').IUsuarioRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @returns {Promise<Array<{id:number, nombre:string, email:string, rol:string, activo:boolean, ultimoAcceso:Date|null}>>}
   */
  async ejecutar() {
    const usuarios = await this.repo.listar();

    // Proyectar sin exponer passwordHash (seguridad OWASP A02)
    return usuarios.map(({ id, nombre, email, rol, activo, ultimoAcceso, creadoEn }) => ({
      id,
      nombre,
      email,
      rol,
      activo,
      ultimoAcceso,
      creadoEn,
    }));
  }
}
