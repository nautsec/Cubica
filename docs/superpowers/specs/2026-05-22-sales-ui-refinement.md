# Sales UI/UX Refinement Design Specification

## 1. Objective
Enhance the Sales module (Facturación & Boletas) with professional financial reporting, advanced filtering, and visual consistency, following a Zabbix-inspired dashboard aesthetic.

## 2. UI Enhancements

### A. High-Impact Metric Cards
Replace the `status-bar` with a grid of `metric-card` components at the top of the list view.
*   **Total Periodo**: Sum of all non-voided documents in the selected period.
*   **Pendiente de Cobro**: Sum of documents in `pendiente` or `vencido` status. (Highlight in Orange/Red).
*   **Recaudado**: Sum of documents in `pagado` status. (Highlight in Green).
*   *Implementation*: Pass these sums from the Controller to the View.

### B. Advanced Filtering Toolbar
Standardize the `table-card__toolbar` across Facturación and Boletas.
*   **Period Selector**: Two dropdowns (Month, Year) to filter the list server-side.
*   **Quick Search**: Real-time client/number filter (Frontend).
*   **Status Filter**: Integrated into the metric cards (clicking a card filters the table).

### C. SII Status Indicators
Add a subtle badge or icon in the "Número" column of the data table.
*   **Checkmark Icon**: If `folioDte` is present (means it's officially issued).
*   **Cloud Icon**: If synchronized from SII/Facto.

## 3. Backend Logic Updates
*   **Controller**: Update the `lista` method to calculate monetary sums, not just item counts.
*   **Filtering**: Update the repository calls to support `month` and `year` parameters.
*   **Formatting**: Ensure all monetary values in the cards use the `formatCurrency` helper.

## 4. Visual Layout (BEM)
```css
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-5);
}
```

---
*Next step: Implement metric calculations in FacturacionController and update the EJS view.*
