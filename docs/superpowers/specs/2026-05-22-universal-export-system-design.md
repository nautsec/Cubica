# Universal Export System Design Specification

## 1. Objective
Provide a unified, server-side system to export data to professional Excel (XLSX) and PDF formats across all major modules of Cúbica ERP.

## 2. Architecture

### A. Centralized `ExportService` (`src/infrastructure/services/ExportService.js`)
A facade that abstracts the complexity of different generators.
*   `toExcel(data, templateName, fileName)`: Uses Carbone to render an XLSX template.
*   `toPdf(html, fileName)`: Uses Puppeteer (via `PdfGenerator`) to generate a PDF.

### B. `ExcelGenerator` (`src/infrastructure/services/ExcelGenerator.js`)
*   Engine: **Carbone.io**.
*   Process: Reads a binary `.xlsx` template from `src/infrastructure/templates/xlsx/`, injects JSON data, and returns a Buffer.

### C. Standardized UI Component
A new partial or helper class for the "Export" button.
*   **Visual**: A "Download" icon button with a dropdown menu.
*   **Options**: "Exportar a Excel (.xlsx)", "Generar Reporte PDF".

## 3. Implementation Scope

The export functionality will be added to the following views:

| Module | Report / View | Data Context |
| :--- | :--- | :--- |
| **Facturación** | Lista de Facturas | All filtered invoices in the period. |
| **Boletas** | Lista de Boletas | All filtered receipts in the period. |
| **Gastos** | Lista de Gastos | Full purchase record (RCV) with totals. |
| **Inventario** | Valorización de Stock | List of products, quantities, costs, and total assets. |
| **RRHH** | Nómina de Sueldos | Summary of all payrolls (liquidaciones) for a month. |
| **Contabilidad** | Libro Diario | Sequential journal entries. |
| **Contabilidad** | Balance 8 Columnas | Summary of all accounts (Trial Balance). |
| **Contabilidad** | Estado de Resultados | Revenue vs. Expenses report. |

## 4. Technical Workflow
1.  **Request**: User clicks "Export Excel".
2.  **Controller**: Fetches the same filtered data used for the view.
3.  **Service**: `ExportService.toExcel(data, 'facturas-template')`.
4.  **Response**: Sends the buffer as an attachment (`Content-Disposition: attachment`).

---
*Next step: Create the ExcelGenerator service and the first set of templates.*
