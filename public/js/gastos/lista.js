/**
 * lista.js — Lógica cliente para la tabla de gastos
 * ESM6 · Sin variables globales
 */
(() => {
  const buscador = document.getElementById('buscador');
  const tabla = document.getElementById('tablaGastos');

  // Búsqueda en tiempo real
  buscador?.addEventListener('input', () => {
    const query = buscador.value.toLowerCase().trim();
    tabla?.querySelectorAll('tr[data-search]').forEach((row) => {
      const match = row.dataset.search.includes(query);
      row.hidden = !match;
    });
  });

  // Ordenamiento de columnas (opcional, pero útil)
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

  // Sincronización con SII/Plugin
  const btnSincronizar = document.getElementById('btnSincronizar');
  btnSincronizar?.addEventListener('click', async () => {
    const plugin = btnSincronizar.dataset.plugin;
    const ok = await CubicaUI.confirm(`¿Desea sincronizar los gastos con ${plugin}?`, {
      title: 'Sincronización de Gastos',
      confirmText: 'Sincronizar Ahora'
    });
    if (!ok) return;

    btnSincronizar.disabled = true;
    const originalContent = btnSincronizar.innerHTML;
    btnSincronizar.innerHTML = '<span>Sincronizando...</span>';

    try {
      const response = await fetch('/gastos/sincronizar', {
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

  // Acuse de Recibo (Aceptar/Rechazar)
  document.querySelectorAll('.btn-acuse').forEach(btn => {
    btn.addEventListener('click', async () => {
      const { id, status } = btn.dataset;
      const isAccept = status === 'ACD';
      
      const title = isAccept ? 'Aceptar Factura' : 'Rechazar Factura';
      const message = isAccept 
        ? '¿Confirmar la aceptación de contenido de esta factura ante el SII?'
        : 'Indique el motivo del rechazo para informar al emisor y al SII:';

      let description = '';
      if (!isAccept) {
        description = await CubicaUI.prompt(message, { title, placeholder: 'Ej: Los precios no corresponden a lo pactado...' });
        if (description === null) return; // Cancelado
        if (!description.trim()) return CubicaUI.toast('Debe indicar un motivo para rechazar.', 'error');
      } else {
        const ok = await CubicaUI.confirm(message, { title, confirmText: 'Aceptar Factura' });
        if (!ok) return;
      }

      btn.disabled = true;
      try {
        const response = await fetch(`/gastos/${id}/acuse`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status, description })
        });
        const result = await response.json();

        if (result.success) {
          CubicaUI.toast(result.message, 'success');
          setTimeout(() => window.location.reload(), 1000);
        } else {
          CubicaUI.alert(result.error, 'Error de Acuse');
        }
      } catch (err) {
        console.error(err);
        CubicaUI.alert('Error de red al intentar enviar el acuse.', 'Error de Conexión');
      } finally {
        btn.disabled = false;
      }
    });
  });

  // Eliminar gasto
  document.querySelectorAll('.btn-eliminar').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ok = await CubicaUI.confirm('¿Eliminar este gasto? Esta acción no se puede deshacer.', {
        title: 'Eliminar Gasto',
        confirmText: 'Eliminar',
        isDanger: true
      });
      if (ok) {
        btn.closest('form').submit();
      }
    });
  });
})();
