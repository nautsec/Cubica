import carbone from 'carbone';
import { promisify } from 'util';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const carboneRender = promisify(carbone.render.bind(carbone));
const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Servicio para generar archivos Excel (XLSX) utilizando Carbone.
 */
export class ExcelGenerator {
  /**
   * Genera un buffer de Excel a partir de un template y datos.
   * @param {Object} data - Datos para inyectar en el template.
   * @param {string} templateName - Nombre del archivo de template (sin extensión).
   * @returns {Promise<Buffer>}
   */
  static async generate(data, templateName) {
    const templatePath = join(__dirname, '../templates/xlsx', `${templateName}.xlsx`);
    return carboneRender(templatePath, data);
  }
}
