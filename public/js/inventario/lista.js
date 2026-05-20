/**
 * lista.js — Lógica cliente para el Inventario
 * ESM6 · Sin variables globales
 */
(() => {
  const buscador = document.getElementById('buscador');
  const filtroCategoria = document.getElementById('filtroCategoria');
  const tabla = document.getElementById('tablaProductos');

  const filtrar = () => {
    const query = buscador?.value.toLowerCase().trim() || '';
    const cat = filtroCategoria?.value || '';

    tabla?.querySelectorAll('tr[data-search]').forEach((row) => {
      const matchSearch = row.dataset.search.includes(query);
      const matchCat = cat === '' || row.dataset.categoria === cat;
      row.hidden = !(matchSearch && matchCat);
    });
  };

  buscador?.addEventListener('input', filtrar);
  filtroCategoria?.addEventListener('change', filtrar);

  // Ordenamiento de columnas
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
