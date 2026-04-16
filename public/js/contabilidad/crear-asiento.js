/**
 * crear-asiento.js — Líneas dinámicas y validación debe=haber en tiempo real.
 * ESM6, sin variables globales, sin innerHTML con datos de usuario.
 */
(() => {
  const form = document.querySelector('#formAsiento');
  const cuerpo = document.querySelector('#cuerpoLineas');
  const btnAgregar = document.querySelector('#btnAgregarLinea');
  const btnBorrador = document.querySelector('#btnGuardarBorrador');
  const btnConfirmar = document.querySelector('#btnConfirmar');
  const inputConfirmar = document.querySelector('#inputConfirmar');
  const tmpl = document.querySelector('#tmplLinea');

  if (!form || !cuerpo || !tmpl) return;

  let indice = 0;

  /**
   * Formatea un número como moneda CLP.
   * @param {number} n
   * @returns {string}
   */
  const formatCLP = (n) => {
    return '$' + n.toLocaleString('es-CL', { minimumFractionDigits: 0 });
  }

  /** Recalcula totales y actualiza el panel de cuadre. */
  const recalcular = () => {
    let debe = 0;
    let haber = 0;

    cuerpo.querySelectorAll('.linea-asiento').forEach((fila) => {
      debe += parseFloat(fila.querySelector('.linea__debe')?.value || '0') || 0;
      haber += parseFloat(fila.querySelector('.linea__haber')?.value || '0') || 0;
    });

    const totalDebeEl = document.querySelector('#totalDebe');
    const totalHaberEl = document.querySelector('#totalHaber');
    const diferenciaEl = document.querySelector('#diferencia');
    const estadoEl = document.querySelector('#estadoCuadre');

    if (totalDebeEl) totalDebeEl.textContent = formatCLP(debe);
    if (totalHaberEl) totalHaberEl.textContent = formatCLP(haber);

    const diferencia = Math.abs(debe - haber);
    if (diferenciaEl) diferenciaEl.textContent = formatCLP(diferencia);

    if (!estadoEl) return;

    if (cuerpo.querySelectorAll('.linea-asiento').length < 2) {
      estadoEl.textContent = '— Ingrese al menos 2 líneas —';
      estadoEl.className = 'asiento-cuadre__estado';
      btnConfirmar?.setAttribute('disabled', 'disabled');
      return;
    }

    if (diferencia <= 0.01) {
      estadoEl.textContent = '✓ El asiento cuadra';
      estadoEl.className = 'asiento-cuadre__estado asiento-cuadre__estado--ok';
      btnConfirmar?.removeAttribute('disabled');
    } else {
      estadoEl.textContent = `✗ Diferencia: ${formatCLP(diferencia)}`;
      estadoEl.className = 'asiento-cuadre__estado asiento-cuadre__estado--error';
      btnConfirmar?.setAttribute('disabled', 'disabled');
    }
  }

  /**
   * Crea una nueva fila de línea de asiento usando el template.
   * Usa cloneNode para evitar manipulación directa de innerHTML.
   */
  const agregarLinea = () => {
    const clone = tmpl.content.cloneNode(true);
    const fila = clone.querySelector('tr');

    // Reemplazar IDX por el índice actual en todos los atributos name
    fila.querySelectorAll('[name]').forEach((el) => {
      el.name = el.name.replace('IDX', String(indice));
    });

    // Agregar listeners de recálculo
    fila.querySelectorAll('.linea__debe, .linea__haber').forEach((input) => {
      input.addEventListener('input', recalcular);
    });

    // Botón eliminar
    fila.querySelector('.btnEliminarLinea')?.addEventListener('click', () => {
      fila.remove();
      recalcular();
    });

    cuerpo.appendChild(fila);
    indice++;
    recalcular();
  }

  // Agregar 2 líneas iniciales
  agregarLinea();
  agregarLinea();

  btnAgregar?.addEventListener('click', agregarLinea);

  btnBorrador?.addEventListener('click', () => {
    if (inputConfirmar) inputConfirmar.value = 'false';
    form.submit();
  });

  btnConfirmar?.addEventListener('click', () => {
    if (inputConfirmar) inputConfirmar.value = 'true';
    form.submit();
  });
})();
