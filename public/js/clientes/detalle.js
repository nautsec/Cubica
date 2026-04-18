/**
 * detalle.js — Lógica cliente para la vista de detalle de cliente
 * - Confirma antes de eliminar
 * - Gestiona tabs: Datos | Oportunidades | Cotizaciones | Facturas | Proyectos
 * ESM6 · .textContent para datos externos · Sin variables globales
 */
(() => {
  // ---- Confirmación de eliminación ----
  const btnEliminar = document.getElementById('btnEliminarCliente');
  const formEliminar = document.getElementById('formEliminar');

  btnEliminar?.addEventListener('click', () => {
    const confirmar = window.confirm(
      '¿Eliminar este cliente? Si tiene facturas o proyectos asociados, solo se desactivará.'
    );
    if (confirmar) {
      formEliminar?.submit();
    }
  });

  // ---- Sistema de tabs ----
  const tabs = document.querySelectorAll('.cliente-tabs__tab');
  const panels = document.querySelectorAll('.cliente-tabs__panel');

  const activarTab = (tabId) => {
    tabs.forEach((t) => {
      t.classList.toggle('cliente-tabs__tab--activo', t.dataset.tab === tabId);
      t.setAttribute('aria-selected', t.dataset.tab === tabId ? 'true' : 'false');
    });
    panels.forEach((p) => {
      p.hidden = p.dataset.panel !== tabId;
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => activarTab(tab.dataset.tab));
  });

  // Activar primer tab al cargar
  if (tabs.length > 0) activarTab(tabs[0].dataset.tab);
})();

