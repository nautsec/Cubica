/**
 * plan-cuentas.js — Toggle del árbol jerárquico del Plan de Cuentas
 * ESM6, sin variables globales, sin innerHTML con datos de usuario.
 */
(() => {
  const arbol = document.querySelector('#arbolCuentas');
  const buscador = document.querySelector('#buscadorCuentas');
  const contador = document.querySelector('#contadorCuentas');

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
      if (ocultar) {
        const chevronHijo = hijo.querySelector('.cuentas-tree__chevron');
        if (chevronHijo) {
          chevronHijo.classList.add('cuentas-tree__chevron--colapsado');
        }
        toggleHijos(hijo, true);
      }
    });
  };

  /**
   * Dado el código de una fila, expande todos sus ancestros en el árbol.
   * @param {string} codigoPadre
   */
  const expandirAncestros = (codigoPadre) => {
    if (!codigoPadre) return;
    const padre = arbol.querySelector(`[data-codigo="${codigoPadre}"]`);
    if (!padre) return;
    padre.classList.remove('cuentas-tree__fila--oculta');
    const chevron = padre.querySelector('.cuentas-tree__chevron');
    if (chevron) chevron.classList.remove('cuentas-tree__chevron--colapsado');
    expandirAncestros(padre.dataset.padre);
  };

  // Delegar click en todos los toggles
  arbol.addEventListener('click', (e) => {
    const toggle = e.target.closest('.cuentas-tree__toggle');
    if (!toggle) return;

    const fila = toggle.closest('.cuentas-tree__fila');
    if (!fila) return;

    const chevron = fila.querySelector('.cuentas-tree__chevron');
    if (!chevron) return;

    const estaColapsado = chevron.classList.contains('cuentas-tree__chevron--colapsado');
    chevron.classList.toggle('cuentas-tree__chevron--colapsado', !estaColapsado);
    toggleHijos(fila, !estaColapsado);
  });

  // Búsqueda en tiempo real con expansión automática de ramas
  buscador?.addEventListener('input', () => {
    const termino = buscador.value.toLowerCase().trim();
    const filas = arbol.querySelectorAll('.cuentas-tree__fila');

    if (!termino) {
      filas.forEach((f) => f.classList.remove('cuentas-tree__fila--oculta'));
      if (contador) contador.textContent = `${filas.length} cuentas`;
      return;
    }

    let visibles = 0;

    // Primera pasada: marcar las que coinciden
    filas.forEach((fila) => {
      const busqueda = fila.dataset.search ?? '';
      if (busqueda.includes(termino)) {
        fila.classList.remove('cuentas-tree__fila--oculta');
        // Expandir todos los ancestros de esta fila
        expandirAncestros(fila.dataset.padre);
        visibles++;
      } else {
        fila.classList.add('cuentas-tree__fila--oculta');
      }
    });

    if (contador) contador.textContent = `${visibles} coincidencias`;
  });
})();
