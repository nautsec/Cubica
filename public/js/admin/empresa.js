(() => {
  'use strict';

  /**
   * Validación de RUT chileno en frontend.
   * Formato aceptado: XX.XXX.XXX-X o sin puntos.
   * Dígito verificador: 0-9 o K.
   * @param {string} rut
   * @returns {boolean}
   */
  function validarRutChileno(rut) {
    if (!rut) return false;
    const limpio = rut.replace(/\./g, '').replace(/-/g, '').toUpperCase();
    if (limpio.length < 2) return false;

    const cuerpo = limpio.slice(0, -1);
    const dvIngresado = limpio.slice(-1);
    if (!/^\d+$/.test(cuerpo)) return false;

    let suma = 0;
    let multiplo = 2;
    let n = Number(cuerpo);

    while (n > 0) {
      suma += (n % 10) * multiplo;
      n = Math.floor(n / 10);
      multiplo = multiplo < 7 ? multiplo + 1 : 2;
    }

    const resultado = 11 - (suma % 11);
    let dvCalculado;
    if (resultado === 11) dvCalculado = '0';
    else if (resultado === 10) dvCalculado = 'K';
    else dvCalculado = String(resultado);

    return dvCalculado === dvIngresado;
  }

  /**
   * Formatea un RUT con puntos y guión mientras el usuario escribe.
   * @param {string} rut
   * @returns {string}
   */
  function formatearRut(rut) {
    const limpio = rut.replace(/\./g, '').replace(/-/g, '').toUpperCase();
    if (limpio.length < 2) return limpio;

    const cuerpo = limpio.slice(0, -1);
    const dv = limpio.slice(-1);

    // Insertar puntos cada 3 dígitos desde la derecha
    const conPuntos = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${conPuntos}-${dv}`;
  }

  const rutInput = document.querySelector('#rut');
  const rutFeedback = document.querySelector('#rutFeedback');
  const form = document.querySelector('#formEmpresa');
  const btnGuardar = document.querySelector('#btnGuardar');

  if (rutInput && rutFeedback) {
    rutInput.addEventListener('input', () => {
      const valor = rutInput.value;
      if (!valor) {
        rutFeedback.textContent = '';
        rutFeedback.className = 'field-hint';
        return;
      }

      const esValido = validarRutChileno(valor);
      rutFeedback.textContent = esValido ? '✓ RUT válido' : '✗ RUT inválido. Formato: XX.XXX.XXX-X';
      rutFeedback.className = `field-hint ${esValido ? 'field-hint--valid' : 'field-hint--invalid'}`;
    });

    rutInput.addEventListener('blur', () => {
      if (rutInput.value.length > 1) {
        rutInput.value = formatearRut(rutInput.value);
      }
    });
  }

  form?.addEventListener('submit', (e) => {
    const rut = rutInput?.value ?? '';
    if (rut && !validarRutChileno(rut)) {
      e.preventDefault();
      rutFeedback.textContent = '✗ Corrige el RUT antes de guardar.';
      rutFeedback.className = 'field-hint field-hint--invalid';
      rutInput?.focus();
    }
  });
})();
