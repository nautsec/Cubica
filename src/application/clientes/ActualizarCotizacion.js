import { LineaCotizacion } from '../../domain/clientes/LineaCotizacion.js';

export class ActualizarCotizacion {
  /** @param {import('../../domain/clientes/ICotizacionRepository.js').ICotizacionRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  async ejecutar(id, dto) {
    const cotizacion = await this.repo.buscarPorId(id);
    if (!cotizacion) throw new Error('Cotización no encontrada.');
    if (cotizacion.estado !== 'borrador') throw new Error('Solo se pueden editar cotizaciones en borrador.');

    if (dto.fechaVencimiento !== undefined) cotizacion.fechaVencimiento = dto.fechaVencimiento || null;
    if (dto.notas !== undefined) cotizacion.notas = dto.notas || null;
    if (dto.oportunidadId !== undefined) cotizacion.oportunidadId = dto.oportunidadId || null;

    if (dto.lineas) {
      cotizacion.lineas = dto.lineas.map((l) => new LineaCotizacion({
        id: l.id || null,
        cotizacionId: cotizacion.id,
        descripcion: l.descripcion,
        cantidad: l.cantidad,
        precioUnitario: l.precioUnitario,
        descuento: l.descuento ?? 0,
      }).recalcular());
    }

    cotizacion.calcularTotales();
    return this.repo.guardar(cotizacion);
  }
}
