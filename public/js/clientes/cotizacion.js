/**
 * cotizacion.js — Lógica cliente para el formulario de cotización
 * - Agregar/eliminar líneas dinámicamente
 * - Calcular subtotal por línea en tiempo real
 * - Calcular IVA 19% y total automáticamente
 * - Formatear montos con Intl.NumberFormat('es-CL')
 * ESM6 · .textContent para datos externos · Sin variables globales · Sin .innerHTML con datos
 */
(() => {
  const TASA_IVA = 0.19;
  const fmt = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });

  const cuerpoLineas = document.getElementById('cuerpoLineas');
  const btnAgregar = document.getElementById('btnAgregarLinea');
  const resSubtotal = document.getElementById('resSubtotal');
  const resIva = document.getElementById('resIva');
  const resTotal = document.getElementById('resTotal');

  let contadorLineas = 0;

  /** Actualiza los totales leyendo todos los subtotalLinea del formulario */
  const recalcularTotales = () => {
    let subtotal = 0;
    cuerpoLineas?.querySelectorAll('[data-subtotal-linea]').forEach((el) => {
      subtotal += Number(el.dataset.subtotalLinea || 0);
    });
    const iva = Math.round(subtotal * TASA_IVA);
    const total = subtotal + iva;
    if (resSubtotal) resSubtotal.textContent = fmt.format(subtotal);
    if (resIva) resIva.textContent = fmt.format(iva);
    if (resTotal) resTotal.textContent = fmt.format(total);
  };

  /** Crea una fila de línea de cotización de forma segura (sin innerHTML con datos) */
  const crearFila = () => {
    const idx = contadorLineas++;
    const tr = document.createElement('tr');
    tr.className = 'data-table__row cotizacion-lineas__fila';
    tr.dataset.subtotalLinea = '0';

    // Descripción (con selector de productos)
    const tdDesc = document.createElement('td');
    tdDesc.className = 'data-table__td';
    
    const inputDesc = document.createElement('input');
    inputDesc.type = 'text';
    inputDesc.className = 'input input--sm';
    inputDesc.name = 'lineas[descripcion]';
    inputDesc.placeholder = 'Seleccione o escriba concepto…';
    inputDesc.required = true;
    inputDesc.setAttribute('list', 'listaProductos');
    
    const inputId = document.createElement('input');
    inputId.type = 'hidden';
    inputId.name = 'lineas[productoId]';
    inputId.value = '';

    inputDesc.addEventListener('change', () => {
      const val = inputDesc.value;
      const prod = window.CUBICA_PRODUCTOS?.find(p => p.nombre === val || `${p.codigo} - ${p.nombre}` === val);
      
      if (prod) {
        inputDesc.value = prod.nombre;
        inputId.value = prod.id;
        inputPrecio.value = prod.precioVenta;
        recalcularLinea();
      } else {
        inputId.value = '';
      }
    });

    tdDesc.appendChild(inputDesc);
    tdDesc.appendChild(inputId);

    // Cantidad
    const tdCant = document.createElement('td');
    tdCant.className = 'data-table__td data-table__td--right';
    const inputCant = document.createElement('input');
    inputCant.type = 'number';
    inputCant.className = 'input input--sm input--num';
    inputCant.name = 'lineas[cantidad]';
    inputCant.min = '1';
    inputCant.value = '1';
    inputCant.required = true;
    tdCant.appendChild(inputCant);

    // Precio unitario
    const tdPrecio = document.createElement('td');
    tdPrecio.className = 'data-table__td data-table__td--right';
    const inputPrecio = document.createElement('input');
    inputPrecio.type = 'number';
    inputPrecio.className = 'input input--sm input--num';
    inputPrecio.name = 'lineas[precioUnitario]';
    inputPrecio.min = '0';
    inputPrecio.value = '0';
    inputPrecio.required = true;
    tdPrecio.appendChild(inputPrecio);

    // Descuento
    const tdDesc2 = document.createElement('td');
    tdDesc2.className = 'data-table__td data-table__td--right';
    const inputDesc2 = document.createElement('input');
    inputDesc2.type = 'number';
    inputDesc2.className = 'input input--sm input--num';
    inputDesc2.name = 'lineas[descuento]';
    inputDesc2.min = '0';
    inputDesc2.max = '100';
    inputDesc2.value = '0';
    tdDesc2.appendChild(inputDesc2);

    // Subtotal (solo lectura)
    const tdSub = document.createElement('td');
    tdSub.className = 'data-table__td data-table__td--right data-table__td--mono';
    const spanSub = document.createElement('span');
    spanSub.textContent = fmt.format(0);
    tdSub.appendChild(spanSub);

    // Botón eliminar
    const tdElim = document.createElement('td');
    tdElim.className = 'data-table__td data-table__td--actions';
    const btnElim = document.createElement('button');
    btnElim.type = 'button';
    btnElim.className = 'btn-icon btn-icon--danger';
    btnElim.setAttribute('aria-label', 'Eliminar línea');
    btnElim.textContent = '✕';
    btnElim.addEventListener('click', () => {
      tr.remove();
      recalcularTotales();
    });
    tdElim.appendChild(btnElim);

    tr.appendChild(tdDesc);
    tr.appendChild(tdCant);
    tr.appendChild(tdPrecio);
    tr.appendChild(tdDesc2);
    tr.appendChild(tdSub);
    tr.appendChild(tdElim);

    /** Recalcular subtotal de la línea al cambiar cualquier campo numérico */
    function recalcularLinea() {
      const cant = Math.max(0, Number(inputCant.value) || 0);
      const precio = Math.max(0, Math.round(Number(inputPrecio.value) || 0));
      const desc = Math.min(100, Math.max(0, Number(inputDesc2.value) || 0));
      const sub = Math.round(cant * precio * (1 - desc / 100));
      spanSub.textContent = fmt.format(sub);
      tr.dataset.subtotalLinea = String(sub);
      recalcularTotales();
    }

    [inputCant, inputPrecio, inputDesc2].forEach((el) => el.addEventListener('input', recalcularLinea));

    return tr;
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
  btnAgregar?.addEventListener('click', () => {
    cuerpoLineas?.appendChild(crearFila());
  });

  // Agregar una línea inicial
  if (cuerpoLineas) cuerpoLineas.appendChild(crearFila());
})();
