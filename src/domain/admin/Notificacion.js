export class Notificacion {
  constructor({
    id,
    titulo,
    mensaje,
    tipo = 'info',
    leida = false,
    vinculo = null,
    usuarioId = null,
    creadoEn = null,
    actualizadoEn = null,
  }) {
    this.id = id;
    this.titulo = titulo;
    this.mensaje = mensaje;
    this.tipo = tipo;
    this.leida = leida;
    this.vinculo = vinculo;
    this.usuarioId = usuarioId;
    this.creadoEn = creadoEn;
    this.actualizadoEn = actualizadoEn;
  }
}
