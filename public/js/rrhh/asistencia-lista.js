/**
 * asistencia-lista.js — Lógica cliente para las tablas de asistencia
 * ESM6 · Sin variables globales
 */
(() => {
  const buscador = document.getElementById('buscador');
  const tabla = document.getElementById('tablaAsistencia');

  // Búsqueda en tiempo real
  buscador?.addEventListener('input', () => {
    const query = buscador.value.toLowerCase().trim();
    tabla?.querySelectorAll('tr[data-search]').forEach((row) => {
      const match = row.dataset.search.toLowerCase().includes(query);
      row.hidden = !match;
    });
  });

  // Ordenamiento de columnas (opcional)
  tabla?.querySelectorAll('.data-table__th--sortable').forEach((th) => {
    th.addEventListener('click', () => {
      const tbody = tabla.querySelector('tbody');
      const rows = [...tbody.querySelectorAll('tr[data-search]')];
      const asc = th.dataset.order !== 'asc';
      th.dataset.order = asc ? 'asc' : 'desc';

      tabla.querySelectorAll('.data-table__th--sortable').forEach((h) => {
        if (h !== th) delete h.dataset.order;
      });

      rows.sort((a, b) => {
        const cellA = a.cells[th.cellIndex]?.textContent.trim() ?? '';
        const cellB = b.cells[th.cellIndex]?.textContent.trim() ?? '';
        return asc
          ? cellA.localeCompare(cellB, 'es', { numeric: true })
          : cellB.localeCompare(cellA, 'es', { numeric: true });
      });

      rows.forEach((r) => tbody.appendChild(r));
    });
  });
})();
