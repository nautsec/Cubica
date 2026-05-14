import puppeteer from 'puppeteer';

/**
 * Servicio centralizado para generar PDFs a partir de HTML (usando EJS renderizado).
 */
export class PdfGenerator {
  /**
   * @param {string} html 
   * @returns {Promise<Buffer>}
   */
  static async generate(html) {
    const browser = await puppeteer.launch({ 
        headless: 'new',
        args: ['--no-sandbox'] 
    });
    const page = await browser.newPage();
    
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' }
    });
    
    await browser.close();
    return pdf;
  }
}
