import { IHistorialLaboralRepository } from '../../domain/rrhh/IHistorialLaboralRepository.js';
import HistorialLaboralModel from '../database/models/HistorialLaboralModel.js';

export class SequelizeHistorialLaboralRepository extends IHistorialLaboralRepository {
  /** 
   * @param {object} entrada 
   * @returns {Promise<any>} 
   */
  async guardar(entrada) {
    return HistorialLaboralModel.create(entrada);
  }
}
