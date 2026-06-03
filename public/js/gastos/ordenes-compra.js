/**
 * ordenes-compra.js — Lógica cliente para la tabla de OC
 * ESM6 · Sin variables globales
 */
(() => {
  const buscador = document.getElementById('buscador');
  const tabla = document.getElementById('tablaOC');
  const formFiltros = document.getElementById('formFiltros');

  // Evitar que el buscador envíe el formulario principal al presionar Enter
  buscador?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
    }
  });

  // Búsqueda en tiempo real
  buscador?.addEventListener('input', () => {
    const query = buscador.value.toLowerCase().trim();
    const rows = tabla?.querySelectorAll('tr[data-search]');
    let count = 0;

    rows?.forEach((row) => {
      const match = row.dataset.search.includes(query);
      row.hidden = !match;
      if (match) count++;
    });

    // Actualizar contador visual si existe
    const counter = document.querySelector('.table-card__count');
    if (counter) {
      counter.textContent = `${count} registros`;
    }
  });

  // Ordenamiento de columnas
  tabla?.querySelectorAll('.data-table__th--sortable').forEach((th) => {
    th.addEventListener('click', () => {
      const tbody = tabla.querySelector('tbody');
      if (!tbody) return;

      const rows = [...tbody.querySelectorAll('tr[data-search]')];
      const asc = th.dataset.order !== 'asc';
      
      // Resetear estados de ordenamiento en otros encabezados
      tabla.querySelectorAll('.data-table__th--sortable').forEach((h) => {
        h.dataset.order = '';
      });
      
      th.dataset.order = asc ? 'asc' : 'desc';

      rows.sort((a, b) => {
        let cellA = a.cells[th.cellIndex]?.textContent.trim() ?? '';
        let cellB = b.cells[th.cellIndex]?.textContent.trim() ?? '';

        // Limpieza para comparaciones numéricas (ej: moneda)
        if (th.classList.contains('data-table__th--right')) {
          cellA = cellA.replace(/[^0-9.-]+/g, '');
          cellB = cellB.replace(/[^0-9.-]+/g, '');
          return asc ? Number(cellA) - Number(cellB) : Number(cellB) - Number(cellA);
        }

        return asc
          ? cellA.localeCompare(cellB, 'es', { numeric: true, sensitivity: 'base' })
          : cellB.localeCompare(cellA, 'es', { numeric: true, sensitivity: 'base' });
      });

      rows.forEach((r) => tbody.appendChild(r));
    });
  });
})();
