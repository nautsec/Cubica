/**
 * detalle.js — Lógica cliente para la vista de detalle de cliente
 * Confirma antes de eliminar.
 * ESM6 · Sin variables globales
 */
(() => {
  const formEliminar = document.getElementById('formEliminar');

  formEliminar?.addEventListener('submit', (e) => {
    const confirmar = window.confirm(
      '¿Eliminar este cliente? Si tiene facturas o proyectos asociados, solo se desactivará.'
    );
    if (!confirmar) {
      e.preventDefault();
    }
  });
})();
