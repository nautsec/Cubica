import { Boleta } from '../../domain/boletas/Boleta.js';

/**
 * Caso de uso: emitir una nueva boleta electrónica (DTE tipo 39, SII Chile).
 *
 * Reglas de negocio:
 *   - El receptor puede ser "Consumidor Final" (sin RUT ni clienteId).
 *   - Los precios de los ítems deben ingresarse CON IVA incluido (monto bruto).
 *   - La boleta se registra directamente como 'pagado' (pago al contado).
 */
export class CrearBoleta {
  /** @param {import('../../domain/boletas/IBoletaRepository.js').IBoletaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{
   *   clienteId?: number|null,
   *   clienteNombre?: string,
   *   items: Array<{descripcion: string, cantidad: number, precioUnitario: number}>,
   *   notas?: string,
   *   rutReceptor?: string,
   *   dvReceptor?: string,
   * }} dto
   * @returns {Promise<import('../../domain/boletas/Boleta.js').Boleta>}
   */
  async ejecutar(dto) {
    if (!Array.isArray(dto.items) || dto.items.length === 0) {
      throw new Error('Debe incluir al menos un concepto.');
    }
    for (const item of dto.items) {
      if (!item.descripcion?.trim()) throw new Error('Cada concepto debe tener una descripción.');
      if (Number(item.cantidad) <= 0) throw new Error('La cantidad debe ser mayor a 0.');
      if (Number(item.precioUnitario) < 0) throw new Error('El precio unitario no puede ser negativo.');
    }

    const itemsNormalizados = dto.items.map((i) => ({
      descripcion: String(i.descripcion).trim(),
      cantidad: Number(i.cantidad),
      precioUnitario: Number(i.precioUnitario),
    }));

    const boleta = new Boleta({
      clienteId: dto.clienteId ?? null,
      clienteNombre: dto.clienteNombre?.trim() || 'Consumidor Final',
      items: itemsNormalizados,
      notas: dto.notas?.trim() || null,
      rutReceptor: dto.rutReceptor?.trim() || null,
      dvReceptor: dto.dvReceptor?.trim() || null,
    });

    const boletaGuardada = await this.repo.guardar(boleta);
    
    // Notificar integración contable
    const { eventBus } = await import('../../infrastructure/events/EventBus.js');
    await eventBus.publish('BOLETA_EMITIDA', boletaGuardada);

    return boletaGuardada;
  }
}
