// Búsqueda en tiempo real sobre la tabla de empleados
const buscador = document.getElementById('buscador');
const tabla = document.getElementById('tablaEmpleados');

buscador?.addEventListener('input', () => {
  const q = buscador.value.toLowerCase().trim();
  tabla?.querySelectorAll('tr[data-search]').forEach((row) => {
    row.hidden = q !== '' && !row.dataset.search.includes(q);
  });
});
