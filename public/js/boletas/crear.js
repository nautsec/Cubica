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

    // TD 1 — Descripción (con datalist de productos)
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
          // Para boletas, el precio debe incluir IVA (1.19)
          priceInput.value = Math.round(prod.precioVenta * 1.19);
          recalcular();
        }
      } else {
        inputId.value = '';
      }
    });

    tdDesc.appendChild(inputDesc);
    tdDesc.appendChild(inputId);

    // TD 2 — Cantidad
    const tdCantidad = document.createElement('td');
    tdCantidad.className = 'data-table__td data-table__td--right';
    const inputCantidad = document.createElement('input');
    inputCantidad.className = 'input input--sm';
    inputCantidad.type = 'number';
    inputCantidad.min = '1';
    inputCantidad.name = `items[${i}][cantidad]`;
    inputCantidad.value = '1';
    inputCantidad.dataset.field = 'cantidad';
    inputCantidad.style.textAlign = 'right';
    inputCantidad.required = true;
    tdCantidad.appendChild(inputCantidad);

    // TD 3 — Precio unitario
    const tdPrecio = document.createElement('td');
    tdPrecio.className = 'data-table__td data-table__td--right';
    const inputPrecio = document.createElement('input');
    inputPrecio.className = 'input input--sm';
    inputPrecio.type = 'number';
    inputPrecio.min = '0';
    inputPrecio.step = '1';
    inputPrecio.name = `items[${i}][precioUnitario]`;
    inputPrecio.value = '0';
    inputPrecio.dataset.field = 'precio';
    inputPrecio.style.textAlign = 'right';
    inputPrecio.required = true;
    tdPrecio.appendChild(inputPrecio);

    // TD 4 — Importe calculado
    const tdImporte = document.createElement('td');
    tdImporte.className = 'data-table__td data-table__td--right data-table__td--mono';
    tdImporte.dataset.field = 'importe';
    tdImporte.textContent = '$0';

    // TD 5 — Botón eliminar con SVG estático
    const tdAcciones = document.createElement('td');
    tdAcciones.className = 'data-table__td data-table__td--actions';
    const btnEliminar = document.createElement('button');
    btnEliminar.type = 'button';
    btnEliminar.className = 'btn-icon btn-eliminar';
    btnEliminar.title = 'Eliminar concepto';
    btnEliminar.setAttribute('aria-label', 'Eliminar concepto');
    // SVG es markup estático sin datos de usuario — uso de innerHTML permitido
    btnEliminar.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>';
    tdAcciones.appendChild(btnEliminar);

    tr.appendChild(tdDesc);
    tr.appendChild(tdCantidad);
    tr.appendChild(tdPrecio);
    tr.appendChild(tdImporte);
    tr.appendChild(tdAcciones);

    tr.querySelectorAll('input[data-field]').forEach((input) => {
      input.addEventListener('input', recalcular);
    });
    btnEliminar.addEventListener('click', () => {
      tr.remove();
      recalcular();
    });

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
