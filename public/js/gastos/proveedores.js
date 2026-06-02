/**
 * proveedores.js — Lógica cliente para la tabla de proveedores
 * ESM6 · Sin variables globales
 */
(() => {
  const buscador = document.getElementById('buscador');
  const tabla = document.getElementById('tablaProveedores');

  // Búsqueda en tiempo real
  buscador?.addEventListener('input', () => {
    const query = buscador.value.toLowerCase().trim();
    tabla?.querySelectorAll('tr[data-search]').forEach((row) => {
      const match = row.dataset.search.includes(query);
      row.hidden = !match;
    });
  });
})();
