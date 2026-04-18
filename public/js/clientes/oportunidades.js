/**
 * oportunidades.js — Lógica cliente para la lista de oportunidades
 * - Filtro en tiempo real por texto
 * - Formateo de valores CLP
 * ESM6 · .textContent para datos externos · Sin variables globales
 */
(() => {
  const buscador = document.getElementById('buscadorOportunidades');
  const tabla = document.getElementById('tablaOportunidades');

  buscador?.addEventListener('input', () => {
    const query = buscador.value.toLowerCase().trim();
    tabla?.querySelectorAll('tr[data-search]').forEach((row) => {
      row.hidden = !row.dataset.search.includes(query);
    });
  });
})();
