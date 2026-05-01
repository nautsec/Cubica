/**
 * Entidad de dominio: DocumentoGenerado
 * Representa la copia persistida de un documento emitido por el ERP.
 *
 * Tipos soportados (uno por módulo que genera documentos imprimibles):
 *   factura           → FacturacionController /imprimir
 *   boleta            → BoletasController /imprimir
 *   cotizacion        → ClientesController /cotizaciones/:id/imprimir
 *   orden_compra      → OrdenesCompraController /:id/imprimir
 *   liquidacion_sueldo → RrhhController /liquidaciones/:id/imprimir
 *
 * El contenido se almacena como HTML renderizado (resultado del EJS o Carbone).
 * Esto permite reproducirlo en cualquier momento sin depender de la plantilla activa.
 */
export class DocumentoGenerado {
  static TIPOS_VALIDOS = [
    'factura',
    'boleta',
    'cotizacion',
    'orden_compra',
    'liquidacion_sueldo',
  ];

  constructor({
    id,
    tipo,
    referenciaId,
    referenciaNombre,
    contenidoHtml,
    generadoPor,
    generadoEn,
    createdAt,
  }) {
    this.id = id ?? null;
    this.tipo = tipo;
    this.referenciaId = referenciaId;          // ID del documento origen (factura.id, etc.)
    this.referenciaNombre = referenciaNombre;   // Ej: "Factura F-000042", "OC-0007"
    this.contenidoHtml = contenidoHtml ?? '';   // HTML renderizado completo
    this.generadoPor = generadoPor ?? null;     // userId (FK a usuarios, opcional)
    this.generadoEn = generadoEn ?? new Date().toISOString();
    this.createdAt = createdAt ?? null;
  }

  validar() {
    const errores = [];
    if (!this.tipo) errores.push('El tipo de documento es obligatorio.');
    else if (!DocumentoGenerado.TIPOS_VALIDOS.includes(this.tipo)) {
      errores.push(`Tipo inválido: "${this.tipo}". Permitidos: ${DocumentoGenerado.TIPOS_VALIDOS.join(', ')}.`);
    }
    if (!this.referenciaId) errores.push('referenciaId es obligatorio.');
    if (!this.referenciaNombre?.trim()) errores.push('referenciaNombre es obligatorio.');
    if (!this.contenidoHtml?.trim()) errores.push('El contenido HTML no puede estar vacío.');
    return { valido: errores.length === 0, errores };
  }
}
