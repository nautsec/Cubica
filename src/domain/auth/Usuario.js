export class Usuario {
  constructor({ id, nombre, email, passwordHash, rol, activo, ultimoAcceso, creadoEn }) {
    this.id = id ?? null;
    this.nombre = nombre;
    this.email = email?.toLowerCase().trim();
    this.passwordHash = passwordHash;
    this.rol = rol ?? 'operaciones';
    this.activo = activo ?? true;
    this.ultimoAcceso = ultimoAcceso ?? null;
    this.creadoEn = creadoEn ?? new Date();
  }

  estaActivo() {
    return this.activo === true;
  }

  esAdmin() {
    return this.rol === 'administracion';
  }

  registrarAcceso() {
    this.ultimoAcceso = new Date();
  }
}
