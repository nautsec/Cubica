/**
 * Entidad de dominio: PlantillaDocumento
 * Representa una plantilla para la generación de documentos tributarios.
 * Soporta dos formatos:
 *   - 'ejs'  → contenido EJS almacenado en contenidoEjs, renderizado a HTML
 *   - 'odt'  → archivo ODT en disco (rutaOdt), procesado por Carbone → PDF
 *
 * Tipos soportados:
 *   factura           → DTE tipo 33 (Factura electrónica)
 *   boleta            → DTE tipo 39 (Boleta electrónica)
 *   cotizacion        → Cotización comercial (módulo Clientes)
 *   orden_compra      → Orden de Compra (módulo Gastos)
 *   liquidacion_sueldo → Liquidación de remuneraciones (módulo RRHH)
 *   nota_de_venta     → Nota de venta interna
 *   presupuesto       → Presupuesto interno
 */
export class PlantillaDocumento {
  static TIPOS_VALIDOS = [
    'factura',
    'boleta',
    'cotizacion',
    'orden_compra',
    'liquidacion_sueldo',
    'nota_de_venta',
    'presupuesto',
  ];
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
