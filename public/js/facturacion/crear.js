/**
 * crear.js — Lógica cliente para el formulario de nueva factura
 * ESM6 · Sin variables globales
 */
(() => {
  const btnAgregar = document.getElementById('btnAgregarItem');
  const itemsBody = document.getElementById('itemsBody');

  // Sincronizar clienteNombre oculto al seleccionar cliente
  const selectCliente = document.getElementById('clienteId');
  const inputClienteNombre = document.getElementById('clienteNombre');
  selectCliente?.addEventListener('change', () => {
    const opt = selectCliente.options[selectCliente.selectedIndex];
    if (inputClienteNombre) inputClienteNombre.value = opt.dataset.nombre ?? '';
  });

  let itemIndex = 0;

  const fmt = (n) =>
    Number(n).toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });

  const recalcular = () => {
    let subtotal = 0;
    itemsBody?.querySelectorAll('tr').forEach((row) => {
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

    const sub = document.getElementById('subtotalDisplay');
    const ivaEl = document.getElementById('ivaDisplay');
    const totalEl = document.getElementById('totalDisplay');
    if (sub) sub.textContent = fmt(subtotal);
    if (ivaEl) ivaEl.textContent = fmt(iva);
    if (totalEl) totalEl.textContent = fmt(total);
  };

  const crearFila = () => {
    const i = itemIndex++;
    const tr = document.createElement('tr');
    tr.className = 'data-table__row';

    // Columna: Descripción (con datalist de productos)
    const tdDesc = document.createElement('td');
    tdDesc.className = 'data-table__td';
    
    const inputDesc = document.createElement('input');
    inputDesc.className = 'input input--sm';
    inputDesc.type = 'text';
    inputDesc.name = `items[${i}][descripcion]`;
    inputDesc.placeholder = 'Seleccione o escriba concepto…';
    inputDesc.required = true;
    inputDesc.setAttribute('list', 'listaProductos');
    
    const inputId = document.createElement('input');
    inputId.type = 'hidden';
    inputId.name = `items[${i}][productoId]`;
    inputId.value = '';

    // Lógica de autocompletado
    inputDesc.addEventListener('change', () => {
      const val = inputDesc.value;
      const prod = window.CUBICA_PRODUCTOS?.find(p => p.nombre === val || `${p.codigo} - ${p.nombre}` === val);
      
      if (prod) {
        inputDesc.value = prod.nombre;
        inputId.value = prod.id;
        const priceInput = tr.querySelector('[data-field="precio"]');
        if (priceInput) {
          priceInput.value = prod.precioVenta;
          recalcular();
        }
      } else {
        inputId.value = '';
      }
    });

    tdDesc.appendChild(inputDesc);
    tdDesc.appendChild(inputId);

    // Columna: Cantidad
    const tdQty = document.createElement('td');
    tdQty.className = 'data-table__td data-table__td--right';
    const inputQty = document.createElement('input');
    inputQty.className = 'input input--sm';
    inputQty.type = 'number';
    inputQty.min = '1';
    inputQty.name = `items[${i}][cantidad]`;
    inputQty.value = '1';
    inputQty.dataset.field = 'cantidad';
    inputQty.classList.add('input--align-right');
    inputQty.required = true;
    inputQty.addEventListener('input', recalcular);
    tdQty.appendChild(inputQty);

    // Columna: Precio Unitario
    const tdPrice = document.createElement('td');
    tdPrice.className = 'data-table__td data-table__td--right';
    const inputPrice = document.createElement('input');
    inputPrice.className = 'input input--sm';
    inputPrice.type = 'number';
    inputPrice.min = '0';
    inputPrice.step = '0.01';
    inputPrice.name = `items[${i}][precioUnitario]`;
    inputPrice.value = '0';
    inputPrice.dataset.field = 'precio';
    inputPrice.classList.add('input--align-right');
    inputPrice.required = true;
    inputPrice.addEventListener('input', recalcular);
    tdPrice.appendChild(inputPrice);

    // Columna: Importe
    const tdImporte = document.createElement('td');
    tdImporte.className = 'data-table__td data-table__td--right data-table__td--mono';
    tdImporte.dataset.field = 'importe';
    tdImporte.textContent = '$0';

    // Columna: Acciones
    const tdActions = document.createElement('td');
    tdActions.className = 'data-table__td data-table__td--actions';
    const btnEliminar = document.createElement('button');
    btnEliminar.type = 'button';
    btnEliminar.className = 'btn-icon btn-eliminar';
    btnEliminar.title = 'Eliminar concepto';
    btnEliminar.setAttribute('aria-label', 'Eliminar concepto');

    // Crear SVG de papelera sin innerHTML
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('width', '14');
    svg.setAttribute('height', '14');

    const polyline = document.createElementNS(svgNS, 'polyline');
    polyline.setAttribute('points', '3 6 5 6 21 6');
    svg.appendChild(polyline);

    const path1 = document.createElementNS(svgNS, 'path');
    path1.setAttribute('d', 'M19 6l-1 14H6L5 6');
    svg.appendChild(path1);

    const path2 = document.createElementNS(svgNS, 'path');
    path2.setAttribute('d', 'M10 11v6');
    svg.appendChild(path2);

    const path3 = document.createElementNS(svgNS, 'path');
    path3.setAttribute('d', 'M14 11v6');
    svg.appendChild(path3);

    const path4 = document.createElementNS(svgNS, 'path');
    path4.setAttribute('d', 'M9 6V4h6v2');
    svg.appendChild(path4);

    btnEliminar.appendChild(svg);
    btnEliminar.addEventListener('click', () => {
      tr.remove();
      recalcular();
    });
    tdActions.appendChild(btnEliminar);

    // Ensamblar fila
    tr.appendChild(tdDesc);
    tr.appendChild(tdQty);
    tr.appendChild(tdPrice);
    tr.appendChild(tdImporte);
    tr.appendChild(tdActions);

    itemsBody?.appendChild(tr);
    recalcular();
  };

  // Inicializar Datalist
  const initDatalist = () => {
    if (document.getElementById('listaProductos')) return;
    const dl = document.createElement('datalist');
    dl.id = 'listaProductos';
    window.CUBICA_PRODUCTOS?.forEach(p => {
      const opt = document.createElement('option');
      opt.value = `${p.codigo} - ${p.nombre}`;
      dl.appendChild(opt);
    });
    document.body.appendChild(dl);
  };

  initDatalist();
  btnAgregar?.addEventListener('click', crearFila);

  // Crear primera fila al cargar
  crearFila();

  // Validar antes de enviar
  document.getElementById('formFactura')?.addEventListener('submit', (e) => {
    if (!itemsBody?.querySelectorAll('tr').length) {
      e.preventDefault();
      alert('Debe agregar al menos un concepto.');
    }
  });
})();
