import { ExcelGenerator } from './ExcelGenerator.js';
import { PdfGenerator } from './PdfGenerator.js';

/**
 * Servicio unificado para la exportación de documentos (Excel y PDF).
 */
export class ExportService {
  /**
   * Genera un archivo Excel y lo envía en la respuesta HTTP.
   * @param {Object} res - Objeto de respuesta de Express.
   * @param {Object} data - Datos para el template.
   * @param {string} templateName - Nombre del template XLSX.
   * @param {string} fileName - Nombre del archivo de salida (sin extensión).
   */
  static async toExcel(res, data, templateName, fileName) {
    const buffer = await ExcelGenerator.generate(data, templateName);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${fileName}.xlsx`);
    return res.send(buffer);
  }

  /**
   * Genera un archivo PDF y lo envía en la respuesta HTTP.
   * @param {Object} res - Objeto de respuesta de Express.
   * @param {string} html - Contenido HTML renderizado.
   * @param {string} fileName - Nombre del archivo de salida (sin extensión).
   */
  static async toPdf(res, html, fileName) {
    const buffer = await PdfGenerator.generate(html);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${fileName}.pdf`);
    return res.send(buffer);
  }
}
