/**
 * crear-asiento.js — Líneas dinámicas y validación debe=haber en tiempo real.
 * ESM6, sin variables globales, sin innerHTML con datos de usuario.
 * Montos CLP enteros (Math.trunc).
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
   * Formatea un número como moneda CLP (entero).
   * @param {number} n
   * @returns {string}
   */
  const formatCLP = (n) =>
    new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(Math.trunc(n));

  /** Recalcula totales y actualiza el panel de cuadre. */
  const recalcular = () => {
    let debe = 0;
    let haber = 0;

    cuerpo.querySelectorAll('.linea-asiento').forEach((fila) => {
      debe += Math.trunc(parseFloat(fila.querySelector('.linea__debe')?.value || '0') || 0);
      haber += Math.trunc(parseFloat(fila.querySelector('.linea__haber')?.value || '0') || 0);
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

    const numLineas = cuerpo.querySelectorAll('.linea-asiento').length;

    if (numLineas < 2) {
      estadoEl.textContent = '— Ingrese al menos 2 líneas —';
      estadoEl.className = 'asiento-cuadre__estado asiento-form__estado';
      btnConfirmar?.setAttribute('disabled', 'disabled');
      return;
    }

    if (diferencia === 0 && debe > 0) {
      estadoEl.textContent = '✓ El asiento cuadra';
      estadoEl.className = 'asiento-cuadre__estado asiento-cuadre__estado--ok asiento-form__estado asiento-form__estado--cuadrado';
      btnConfirmar?.removeAttribute('disabled');
    } else {
      estadoEl.textContent = `✗ Diferencia: ${formatCLP(diferencia)}`;
      estadoEl.className = 'asiento-cuadre__estado asiento-cuadre__estado--error asiento-form__estado asiento-form__estado--descuadrado';
      btnConfirmar?.setAttribute('disabled', 'disabled');
    }
  };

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

    // Garantizar que solo se ingrese un valor por línea (debe XOR haber)
    const inputDebe = fila.querySelector('.linea__debe');
    const inputHaber = fila.querySelector('.linea__haber');

    inputDebe?.addEventListener('input', () => {
      if (Number(inputDebe.value) > 0 && inputHaber) inputHaber.value = '0';
      recalcular();
    });

    inputHaber?.addEventListener('input', () => {
      if (Number(inputHaber.value) > 0 && inputDebe) inputDebe.value = '0';
      recalcular();
    });

    // Botón eliminar
    fila.querySelector('.btnEliminarLinea')?.addEventListener('click', () => {
      fila.remove();
      recalcular();
    });

    cuerpo.appendChild(fila);
    indice++;
    recalcular();
  };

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
