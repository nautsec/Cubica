import { Empleado } from '../../domain/rrhh/Empleado.js';
import { HistorialLaboral } from '../../domain/rrhh/HistorialLaboral.js';

export class ActualizarEmpleado {
  /** 
   * @param {import('../../domain/rrhh/IEmpleadoRepository.js').IEmpleadoRepository} repo 
   * @param {import('../../domain/rrhh/IHistorialLaboralRepository.js').IHistorialLaboralRepository} historialRepo
   */
  constructor(repo, historialRepo) {
    this.repo = repo;
    this.historialRepo = historialRepo;
  }

  async ejecutar(id, cambios) {
    const actual = await this.repo.buscarPorId(id);
    if (!actual) throw new Error(`Empleado ${id} no encontrado.`);

    // Rastrear cambios críticos
    const camposRastreo = ['sueldoBase', 'cargo', 'departamento', 'tipoContrato'];
    
    for (const f of camposRastreo) {
      if (cambios[f] !== undefined) {
        let valorNuevo = cambios[f];
        let valorAntiguo = actual[f];

        // Normalizar comparaciones numéricas
        if (f === 'sueldoBase') {
          valorNuevo = Math.round(Number(valorNuevo));
          valorAntiguo = Math.round(Number(valorAntiguo));
        }

        if (valorAntiguo !== valorNuevo) {
          const historial = new HistorialLaboral({
            empleadoId: id,
            campoModificado: f,
            valorAntiguo: String(valorAntiguo),
            valorNuevo: String(valorNuevo),
            fechaCambio: new Date(),
            motivo: 'Actualización de ficha',
          });
          await this.historialRepo.guardar(historial);
        }
      }
    }

    const actualizado = new Empleado({ ...actual, ...cambios, id: actual.id });
    return this.repo.guardar(actualizado);
  }
}
