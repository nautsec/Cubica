/**
 * editar.js — Lógica cliente para el formulario de edición de factura
 * ESM6 · Sin variables globales · IIFE
 */
(() => {
  const itemsBody = document.getElementById('itemsBody');
  const btnAgregar = document.getElementById('btnAgregarItem');
  const selectCliente = document.getElementById('clienteId');
  const inputClienteNombre = document.getElementById('clienteNombre');

  // Sincronizar clienteNombre oculto al cambiar selección
  selectCliente?.addEventListener('change', () => {
    const opt = selectCliente.options[selectCliente.selectedIndex];
    if (inputClienteNombre) inputClienteNombre.value = opt.dataset.nombre ?? '';
  });

  const fmt = (n) =>
    Number(n).toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });

  const recalcular = () => {
    let subtotal = 0;
    itemsBody?.querySelectorAll('tr[data-item-row]').forEach((row) => {
      const qty = Number(row.querySelector('[data-field="cantidad"]')?.value ?? 0);
      const price = Number(row.querySelector('[data-field="precio"]')?.value ?? 0);
      const importe = qty * price;
      subtotal += importe;
      const importeCell = row.querySelector('[data-field="importe"]');
      if (importeCell) importeCell.textContent = fmt(importe);
    });

    const tasaIva = window.CUBICA_CONFIG?.TASA_IVA || 0.19;
    const iva = subtotal * tasaIva;
    const total = subtotal + iva;

    const subEl = document.getElementById('subtotalDisplay');
    const ivaEl = document.getElementById('ivaDisplay');
    const totalEl = document.getElementById('totalDisplay');
    if (subEl) subEl.textContent = fmt(subtotal);
    if (ivaEl) ivaEl.textContent = fmt(iva);
    if (totalEl) totalEl.textContent = fmt(total);
  };

  let itemIndex = 0;

  const crearFila = ({ descripcion = '', cantidad = 1, precioUnitario = 0 } = {}) => {
    const i = itemIndex++;
    const tr = document.createElement('tr');
    tr.className = 'data-table__row';
    tr.dataset.itemRow = '1';

    const tdDesc = document.createElement('td');
    tdDesc.className = 'data-table__td';
    const inputDesc = document.createElement('input');
    inputDesc.className = 'input input--sm';
    inputDesc.type = 'text';
    inputDesc.name = `items[${i}][descripcion]`;
    inputDesc.placeholder = 'Descripción del servicio o producto';
    inputDesc.required = true;
    inputDesc.value = descripcion;
    tdDesc.appendChild(inputDesc);

    const tdQty = document.createElement('td');
    tdQty.className = 'data-table__td data-table__td--right';
    const inputQty = document.createElement('input');
    inputQty.className = 'input input--sm';
    inputQty.type = 'number';
    inputQty.min = '1';
    inputQty.name = `items[${i}][cantidad]`;
    inputQty.value = String(cantidad);
    inputQty.dataset.field = 'cantidad';
    inputQty.classList.add('input--align-right');
    inputQty.required = true;
    inputQty.addEventListener('input', recalcular);
    tdQty.appendChild(inputQty);

    const tdPrice = document.createElement('td');
    tdPrice.className = 'data-table__td data-table__td--right';
    const inputPrice = document.createElement('input');
    inputPrice.className = 'input input--sm';
    inputPrice.type = 'number';
    inputPrice.min = '0';
    inputPrice.step = '0.01';
    inputPrice.name = `items[${i}][precioUnitario]`;
    inputPrice.value = String(precioUnitario);
    inputPrice.dataset.field = 'precio';
    inputPrice.classList.add('input--align-right');
    inputPrice.required = true;
    inputPrice.addEventListener('input', recalcular);
    tdPrice.appendChild(inputPrice);

    const tdImporte = document.createElement('td');
    tdImporte.className = 'data-table__td data-table__td--right data-table__td--mono';
    tdImporte.dataset.field = 'importe';
    tdImporte.textContent = fmt(cantidad * precioUnitario);

    const tdActions = document.createElement('td');
    tdActions.className = 'data-table__td data-table__td--actions';
    const btnEliminar = document.createElement('button');
    btnEliminar.type = 'button';
    btnEliminar.className = 'btn-icon btn-eliminar';
    btnEliminar.title = 'Eliminar concepto';
    btnEliminar.setAttribute('aria-label', 'Eliminar concepto');
    // SVG papelera sin innerHTML con datos de usuario — es markup estático
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('width', '14');
    svg.setAttribute('height', '14');
    const paths = [
      ['polyline', { points: '3 6 5 6 21 6' }],
      ['path', { d: 'M19 6l-1 14H6L5 6' }],
      ['path', { d: 'M10 11v6' }],
      ['path', { d: 'M14 11v6' }],
      ['path', { d: 'M9 6V4h6v2' }],
    ];
    paths.forEach(([tag, attrs]) => {
      const el = document.createElementNS(svgNS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      svg.appendChild(el);
    });
    btnEliminar.appendChild(svg);
    btnEliminar.addEventListener('click', () => {
      tr.remove();
      recalcular();
    });
    tdActions.appendChild(btnEliminar);

    tr.appendChild(tdDesc);
    tr.appendChild(tdQty);
    tr.appendChild(tdPrice);
    tr.appendChild(tdImporte);
    tr.appendChild(tdActions);

    itemsBody?.appendChild(tr);
  };

  // Cargar ítems iniciales desde el JSON embebido en la vista (sin eval, sin innerHTML con datos externos)
  const initItems = () => {
    const dataEl = document.getElementById('itemsData');
    if (!dataEl) return;
    let items = [];
    try {
      items = JSON.parse(dataEl.textContent ?? '[]');
    } catch {
      items = [];
    }
    if (!Array.isArray(items) || items.length === 0) {
      crearFila();
    } else {
      items.forEach((item) => crearFila(item));
    }
    recalcular();
  };

  btnAgregar?.addEventListener('click', () => {
    crearFila();
    recalcular();
  });

  // Validar antes de enviar
  document.getElementById('formEditar')?.addEventListener('submit', (e) => {
    const filas = itemsBody?.querySelectorAll('tr[data-item-row]');
    if (!filas || filas.length === 0) {
      e.preventDefault();
      alert('Debe agregar al menos un concepto.');
    }
  });

  initItems();
})();
