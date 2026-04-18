/**
 * Entidad de dominio: PlantillaDocumento
 * Representa una plantilla EJS para la generación de documentos tributarios.
 * No depende de ninguna capa de infraestructura.
 *
 * Tipos soportados:
 *   factura      → DTE tipo 33 (Factura electrónica)
 *   nota_de_venta
 *   presupuesto
 */
export class PlantillaDocumento {
  static TIPOS_VALIDOS = ['factura', 'nota_de_venta', 'presupuesto'];

  constructor({ id, tipo, nombre, contenidoEjs, esDefault, activa }) {
    this.id = id ?? null;
    this.tipo = tipo;
    this.nombre = nombre?.trim() ?? '';
    this.contenidoEjs = contenidoEjs ?? '';
    this.esDefault = esDefault ?? false;
    this.activa = activa ?? true;
  }

  /**
   * Valida los campos obligatorios.
   * @returns {{ valido: boolean, errores: string[] }}
   */
  validar() {
    const errores = [];

    if (!this.tipo) errores.push('El tipo de plantilla es obligatorio.');
    else if (!PlantillaDocumento.TIPOS_VALIDOS.includes(this.tipo)) {
      errores.push(`Tipo inválido. Debe ser: ${PlantillaDocumento.TIPOS_VALIDOS.join(', ')}.`);
    }

    if (!this.nombre) errores.push('El nombre de la plantilla es obligatorio.');
    if (!this.contenidoEjs?.trim()) errores.push('El contenido EJS de la plantilla es obligatorio.');

    return { valido: errores.length === 0, errores };
  }
}
