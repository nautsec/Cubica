/**
 * plan-cuentas.js — Toggle del árbol jerárquico del Plan de Cuentas
 * ESM6, sin variables globales, sin innerHTML con datos de usuario.
 */
(() => {
  const arbol = document.querySelector('#arbolCuentas');
  const buscador = document.querySelector('#buscadorCuentas');

  if (!arbol) return;

  /**
   * Colapsa/expande los hijos directos e indirectos de una fila de grupo.
   * @param {HTMLElement} fila
   * @param {boolean} ocultar
   */
  const toggleHijos = (fila, ocultar) => {
    const codigoPadre = fila.dataset.codigo;
    const hijos = arbol.querySelectorAll(`[data-padre="${codigoPadre}"]`);

    hijos.forEach((hijo) => {
      if (ocultar) {
        hijo.classList.add('cuentas-tree__fila--oculta');
      } else {
        hijo.classList.remove('cuentas-tree__fila--oculta');
      }
      // Colapsar también sub-hijos si el padre se oculta
      if (ocultar) {
        const chevronHijo = hijo.querySelector('.cuentas-tree__chevron');
        if (chevronHijo) {
          chevronHijo.classList.add('cuentas-tree__chevron--colapsado');
        }
        toggleHijos(hijo, true);
      }
    });
  }

  // Delegar click en todos los toggles
  arbol.addEventListener('click', (e) => {
    const toggle = e.target.closest('.cuentas-tree__toggle');
    if (!toggle) return;

    const fila = toggle.closest('.cuentas-tree__fila');
    if (!fila) return;

    const chevron = fila.querySelector('.cuentas-tree__chevron');
    if (!chevron) return; // no es un grupo

    const estaColapsado = chevron.classList.contains('cuentas-tree__chevron--colapsado');
    chevron.classList.toggle('cuentas-tree__chevron--colapsado', !estaColapsado);
    toggleHijos(fila, !estaColapsado);
  });

  // Búsqueda en tiempo real
  buscador?.addEventListener('input', () => {
    const termino = buscador.value.toLowerCase().trim();
    const filas = arbol.querySelectorAll('.cuentas-tree__fila');

    if (!termino) {
      filas.forEach((f) => f.classList.remove('cuentas-tree__fila--oculta'));
      return;
    }

    filas.forEach((fila) => {
      const busqueda = fila.dataset.search ?? '';
      const coincide = busqueda.includes(termino);
      fila.classList.toggle('cuentas-tree__fila--oculta', !coincide);
    });
  });
})();
