/**
 * Entidad de dominio: PlantillaDocumento
 * Representa una plantilla para la generación de documentos tributarios.
 * Soporta dos formatos:
 *   - 'ejs'  → contenido EJS almacenado en contenidoEjs, renderizado a HTML
 *   - 'odt'  → archivo ODT en disco (rutaOdt), procesado por Carbone → PDF
 *
 * Tipos soportados:
 *   factura      → DTE tipo 33 (Factura electrónica)
 *   nota_de_venta
 *   presupuesto
 */
export class PlantillaDocumento {
  static TIPOS_VALIDOS = ['factura', 'nota_de_venta', 'presupuesto'];
  static FORMATOS_VALIDOS = ['ejs', 'odt'];

  constructor({ id, tipo, nombre, contenidoEjs, rutaOdt, esDefault, activa }) {
    this.id = id ?? null;
    this.tipo = tipo;
    this.nombre = nombre?.trim() ?? '';
    this.contenidoEjs = contenidoEjs ?? null;
    this.rutaOdt = rutaOdt ?? null;
    this.esDefault = esDefault ?? false;
    this.activa = activa ?? true;
  }

  /** @returns {'ejs'|'odt'} */
  get formato() {
    return this.rutaOdt ? 'odt' : 'ejs';
  }

  /**
   * Valida los campos obligatorios según el formato.
   * @returns {{ valido: boolean, errores: string[] }}
   */
  validar() {
    const errores = [];

    if (!this.tipo) errores.push('El tipo de plantilla es obligatorio.');
    else if (!PlantillaDocumento.TIPOS_VALIDOS.includes(this.tipo)) {
      errores.push(`Tipo inválido. Debe ser: ${PlantillaDocumento.TIPOS_VALIDOS.join(', ')}.`);
    }

    if (!this.nombre) errores.push('El nombre de la plantilla es obligatorio.');

    if (this.formato === 'odt') {
      if (!this.rutaOdt) errores.push('Debe subir un archivo ODT.');
    } else {
      if (!this.contenidoEjs?.trim()) errores.push('El contenido EJS de la plantilla es obligatorio.');
    }

    return { valido: errores.length === 0, errores };
  }
}
