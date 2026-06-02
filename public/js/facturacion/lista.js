/**
 * lista.js — Lógica cliente para la tabla de facturas
 * ESM6 · Sin variables globales
 */
(() => {
  const buscador = document.getElementById('buscador');
  const tabla = document.getElementById('tablaFacturas');

  // Búsqueda en tiempo real
  buscador?.addEventListener('input', () => {
    const query = buscador.value.toLowerCase().trim();
    tabla?.querySelectorAll('tr[data-search]').forEach((row) => {
      const match = row.dataset.search.includes(query);
      row.hidden = !match;
    });
  });

  // Ordenamiento de columnas
  tabla?.querySelectorAll('.data-table__th--sortable').forEach((th) => {
    th.addEventListener('click', () => {
      const col = th.dataset.col;
      const tbody = tabla.querySelector('tbody');
      const rows = [...tbody.querySelectorAll('tr[data-search]')];
      const asc = th.dataset.order !== 'asc';
      th.dataset.order = asc ? 'asc' : 'desc';

      // Resetear otros encabezados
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

  // Sincronización con SII/Plugin
  const btnSincronizar = document.getElementById('btnSincronizar');
  btnSincronizar?.addEventListener('click', async () => {
    const plugin = btnSincronizar.dataset.plugin;
    const ok = await CubicaUI.confirm(`¿Desea sincronizar los registros de compras y ventas con ${plugin}?`, {
      title: 'Sincronización SII',
      confirmText: 'Sincronizar Ahora'
    });
    if (!ok) return;

    btnSincronizar.disabled = true;
    const originalContent = btnSincronizar.innerHTML;
    btnSincronizar.innerHTML = '<span>Sincronizando...</span>';

    try {
      const response = await fetch('/facturacion/sincronizar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const result = await response.json();

      if (result.success) {
        CubicaUI.toast(result.message || 'Sincronización completada.', 'success');
        setTimeout(() => window.location.reload(), 1500);
      } else {
        CubicaUI.alert(`Error: ${result.error}`, 'Falla de Sincronización');
      }
    } catch (err) {
      console.error(err);
      CubicaUI.alert('Error de red al intentar sincronizar.', 'Error de Conexión');
    } finally {
      btnSincronizar.disabled = false;
      btnSincronizar.innerHTML = originalContent;
    }
  });

  // Sincronización de Pagos
  const btnSincronizarPagos = document.getElementById('btnSincronizarPagos');
  btnSincronizarPagos?.addEventListener('click', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const mes = urlParams.get('mes') || (new Date().getMonth() + 1);
    const anio = urlParams.get('anio') || new Date().getFullYear();

    const ok = await CubicaUI.confirm(`¿Desea actualizar el estado de pago de las facturas de ${mes}/${anio}?`, {
      title: 'Sincronizar Pagos',
      confirmText: 'Actualizar Ahora'
    });
    if (!ok) return;

    btnSincronizarPagos.disabled = true;
    const originalContent = btnSincronizarPagos.innerHTML;
    btnSincronizarPagos.innerHTML = '<span>Verificando pagos...</span>';

    try {
      const response = await fetch(`/facturacion/sincronizar-pagos?mes=${mes}&anio=${anio}`, {
        method: 'POST'
      });
      const result = await response.json();

      if (result.success) {
        CubicaUI.toast(result.message, 'success');
        setTimeout(() => window.location.reload(), 1500);
      } else {
        CubicaUI.alert(`Error: ${result.error}`, 'Falla de Sincronización');
      }
    } catch (err) {
      console.error(err);
      CubicaUI.alert('Error de red al intentar sincronizar pagos.', 'Error de Conexión');
    } finally {
      btnSincronizarPagos.disabled = false;
      btnSincronizarPagos.innerHTML = originalContent;
    }
  });
})();
