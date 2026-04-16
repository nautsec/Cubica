/**
 * inventario/crear.js — Cálculo de margen en tiempo real
 * ESM6 · Sin variables globales
 */
(() => {
  const panelMargen = document.getElementById('panelMargen');
  const margenValor = document.getElementById('margenValor');

  if (!panelMargen || !margenValor) return;

  const inputCompra = document.getElementById('precioCompra');
  const inputVenta = document.getElementById('precioVenta');

  const actualizarMargen = () => {
    const compra = parseInt(inputCompra?.value || '0', 10) || 0;
    const venta = parseInt(inputVenta?.value || '0', 10) || 0;
    const margen = venta - compra;
    const pct = compra > 0 ? Math.round((margen / compra) * 100) : null;

    const formateado = margen.toLocaleString('es-CL', { minimumFractionDigits: 0 });
    margenValor.textContent = pct !== null
      ? `$${formateado} (${pct}%)`
      : `$${formateado}`;
    margenValor.style.color = margen >= 0 ? 'var(--color-success)' : 'var(--color-danger)';
  };

  inputCompra?.addEventListener('input', actualizarMargen);
  inputVenta?.addEventListener('input', actualizarMargen);

  actualizarMargen();
})();
