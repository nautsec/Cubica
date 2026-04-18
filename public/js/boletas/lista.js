/**
 * lista.js — Búsqueda en tiempo real y ordenamiento de la tabla de boletas
 * ESM6 · Sin variables globales
 */
(() => {
  const buscador = document.getElementById('buscador');
  const tabla = document.getElementById('tablaBoletas');

  // ── Búsqueda en tiempo real ───────────────────────────────────────────────
  buscador?.addEventListener('input', () => {
    const q = buscador.value.toLowerCase().trim();
    tabla?.querySelectorAll('tbody tr[data-search]').forEach((tr) => {
      tr.style.display = tr.dataset.search.includes(q) ? '' : 'none';
    });
  });

  // ── Ordenamiento por columna (click en encabezado) ────────────────────────
  let lastCol = null;
  let asc = true;

  tabla?.querySelectorAll('th[data-col]').forEach((th) => {
    th.style.cursor = 'pointer';
    th.addEventListener('click', () => {
      const col = th.dataset.col;
      if (lastCol === col) {
        asc = !asc;
      } else {
        asc = true;
        lastCol = col;
      }

      const colIndex = [...th.parentElement.children].indexOf(th);
      const rows = [...(tabla.querySelector('tbody')?.rows ?? [])];

      rows
        .sort((a, b) => {
          const va = a.cells[colIndex]?.textContent.trim() ?? '';
          const vb = b.cells[colIndex]?.textContent.trim() ?? '';
          return asc
            ? va.localeCompare(vb, 'es-CL', { numeric: true })
            : vb.localeCompare(va, 'es-CL', { numeric: true });
        })
        .forEach((r) => tabla.querySelector('tbody')?.appendChild(r));
    });
  });
})();
