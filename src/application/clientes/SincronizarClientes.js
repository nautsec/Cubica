import { Cliente } from '../../domain/clientes/Cliente.js';

export class SincronizarClientes {
  /**
   * @param {import('../../domain/clientes/IClienteRepository.js').IClienteRepository} repo
   */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{ plugin: import('../../infrastructure/plugins/IBillingPlugin.js').default }} params
   */
  async ejecutar({ plugin }) {
    console.log(`[SincronizarClientes] Iniciando sincronización con ${plugin.getNombre()}`);
    
    // El plugin debe implementar sincronizarContactos
    const result = await plugin.sincronizarContactos();
    
    if (!result.success) {
      throw new Error(`Error del plugin: ${result.error}`);
    }

    const externalContacts = result.contacts || [];
    let insertados = 0;
    let actualizados = 0;
    let errores = 0;

    for (const contact of externalContacts) {
      try {
        const rutFull = contact.tax_id_code; // Formato 12345678-9
        if (!rutFull) continue;

        const existente = await this.repo.buscarPorRut(rutFull);
        
        // Mapear campos de Facto (Koywe) a Cúbica
        const data = {
          nombre: contact.legal_name || contact.name,
          rut: rutFull,
          tipo: contact.tax_id_type === 'CL-RUT' ? 'persona_juridica' : 'persona_natural',
          giro: contact.activity || null,
          direccion: contact.address || null,
          comuna: contact.district || null,
          region: contact.city || null,
          email: contact.email || null,
          telefono: contact.phone || null,
          contacto: contact.contact_person || null,
          estado: 'activo'
        };

        if (existente) {
          await this.repo.actualizar(existente.id, data);
          actualizados++;
        } else {
          const nuevo = new Cliente({
            ...data,
            codigo: `FACTO-${contact.contact_id || Date.now()}`
          });
          nuevo.validar();
          await this.repo.guardar(nuevo);
          insertados++;
        }
      } catch (err) {
        console.error(`[SincronizarClientes] Error procesando contacto ${contact.tax_id_code}:`, err.message);
        errores++;
      }
    }

    return {
      total: externalContacts.length,
      insertados,
      actualizados,
      errores
    };
  }
}
