export class AcuseRecibo {
  /**
   * @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} repo
   */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{
   *   gastoId: number,
   *   status: 'ACD'|'ERM'|'RCD'|'RFT'|'RFP',
   *   description?: string,
   *   plugin: import('../../infrastructure/plugins/IBillingPlugin.js').default
   * }} params
   */
  async ejecutar({ gastoId, status, description, plugin }) {
    const gasto = await this.repo.buscarPorId(gastoId);
    if (!gasto) throw new Error('Gasto no encontrado.');
    if (!gasto.documentoId) throw new Error('Este gasto no tiene un ID de documento vinculado para realizar el acuse.');

    console.log(`[AcuseRecibo] Enviando estado ${status} para documento ${gasto.documentoId} via ${plugin.getNombre()}`);
    
    // 1. Enviar a través del plugin
    const result = await plugin.enviarAcuseRecibo(gasto.documentoId, status, description);

    if (!result.success) {
      throw new Error(`Error al enviar acuse a Facto: ${result.error}`);
    }

    // 2. Actualizar localmente si es una aceptación
    if (['ACD', 'ERM'].includes(status)) {
      await this.repo.guardar({
        ...gasto,
        fechaAcuse: new Date().toISOString().slice(0, 10),
        estadoRcv: 'REGISTRO'
      });
    } else {
      // Si es un reclamo (rechazo)
      await this.repo.guardar({
        ...gasto,
        estadoRcv: 'NO_INCLUIR',
        descripcion: `${gasto.descripcion || ''} [RECHAZADA: ${status} - ${description || ''}]`.trim()
      });
    }

    return { success: true };
  }
}
