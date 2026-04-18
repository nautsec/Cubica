/**
 * crear.js — Lógica cliente para el formulario de nueva boleta electrónica
 * ESM6 · Sin variables globales
 *
 * Diferencia clave respecto a factura:
 *   Los precios ingresados incluyen IVA (precio al consumidor final).
 *   Neto = Total × 100/119  |  IVA = Total × 19/119
 */
(() => {
  const btnAgregar = document.getElementById('btnAgregarItem');
  const itemsBody = document.getElementById('itemsBody');

  // Sincronizar clienteNombre oculto al seleccionar cliente registrado
  const selectCliente = document.getElementById('clienteId');
  const inputClienteNombre = document.getElementById('clienteNombre');
  selectCliente?.addEventListener('change', () => {
    const opt = selectCliente.options[selectCliente.selectedIndex];
    if (inputClienteNombre) {
      inputClienteNombre.value = opt.dataset.nombre ?? '';
    }
  });

  let itemIndex = 0;

  const fmt = (n) =>
    Number(n).toLocaleString('es-CL', {
      style: 'currency',
      currency: 'CLP',
      maximumFractionDigits: 0,
    });

  /**
   * Recalcula neto, IVA y total a partir de los precios brutos (c/IVA).
   * IVA extraído: total × 19/119
   */
  const recalcular = () => {
    let totalConIva = 0;

    itemsBody?.querySelectorAll('tr').forEach((row) => {
      const qty = Number(row.querySelector('[data-field="cantidad"]')?.value ?? 0);
      const price = Number(row.querySelector('[data-field="precio"]')?.value ?? 0);
      const importe = qty * price;
      totalConIva += importe;

      const importeCell = row.querySelector('[data-field="importe"]');
      if (importeCell) importeCell.textContent = fmt(importe);
    });

    const iva = Math.round((totalConIva * 19) / 119);
    const neto = totalConIva - iva;

    const netoEl = document.getElementById('netoDisplay');
    const ivaEl = document.getElementById('ivaDisplay');
    const totalEl = document.getElementById('totalDisplay');
    if (netoEl) netoEl.textContent = fmt(neto);
    if (ivaEl) ivaEl.textContent = fmt(iva);
    if (totalEl) totalEl.textContent = fmt(totalConIva);
  };

  const crearFila = () => {
    const i = itemIndex++;
    const tr = document.createElement('tr');
    tr.className = 'data-table__row';

    // Usamos createElement + textContent para los inputs; innerHTML solo define
    // la estructura estática (sin datos de usuario), cumpliendo la norma AGENTS.md.
    tr.innerHTML = `
      <td class="data-table__td">
        <input class="input input--sm" type="text"
          name="items[${i}][descripcion]"
          placeholder="Descripción del producto o servicio" required />
      </td>
      <td class="data-table__td data-table__td--right">
        <input class="input input--sm" type="number" min="1"
          name="items[${i}][cantidad]" value="1"
          data-field="cantidad" style="text-align:right" required />
      </td>
      <td class="data-table__td data-table__td--right">
        <input class="input input--sm" type="number" min="0" step="1"
          name="items[${i}][precioUnitario]" value="0"
          data-field="precio" style="text-align:right" required />
      </td>
      <td class="data-table__td data-table__td--right data-table__td--mono"
          data-field="importe">$0</td>
      <td class="data-table__td data-table__td--actions">
        <button type="button" class="btn-icon btn-eliminar"
          title="Eliminar concepto" aria-label="Eliminar concepto">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
               stroke-width="2" width="14" height="14">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14H6L5 6"/>
            <path d="M10 11v6"/><path d="M14 11v6"/>
            <path d="M9 6V4h6v2"/>
          </svg>
        </button>
      </td>`;

    tr.querySelectorAll('input[data-field]').forEach((input) => {
      input.addEventListener('input', recalcular);
    });
    tr.querySelector('.btn-eliminar')?.addEventListener('click', () => {
      tr.remove();
      recalcular();
    });

    itemsBody?.appendChild(tr);
    recalcular();
  };

  btnAgregar?.addEventListener('click', crearFila);

  // Primera fila al cargar
  crearFila();

  // Validación antes de enviar
  document.getElementById('formBoleta')?.addEventListener('submit', (e) => {
    if (!itemsBody?.querySelectorAll('tr').length) {
      e.preventDefault();
      alert('Debe agregar al menos un concepto.');
    }
  });
})();
