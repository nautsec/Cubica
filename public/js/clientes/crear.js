/**
 * crear.js — Lógica cliente para el formulario de cliente (crear y editar)
 * - Máscara RUT en tiempo real (formato XX.XXX.XXX-X)
 * - Validación visual del RUT con algoritmo módulo 11
 * - Toggle de campos por tipo_persona
 * ESM6 · Sin variables globales · .textContent para datos externos
 */
(() => {
  // ---- Validación RUT (módulo 11) ----
  function limpiarRut(rut) {
    return String(rut).replace(/\./g, '').replace(/-/g, '').trim().toUpperCase();
  }

  function validarRut(rut) {
    const limpio = limpiarRut(rut);
    if (limpio.length < 2) return false;
    const cuerpo = limpio.slice(0, -1);
    const dvIngresado = limpio.slice(-1);
    if (!/^\d+$/.test(cuerpo)) return false;
    let suma = 0;
    let mult = 2;
    for (let i = cuerpo.length - 1; i >= 0; i--) {
      suma += parseInt(cuerpo[i], 10) * mult;
      mult = mult === 7 ? 2 : mult + 1;
    }
    const resto = suma % 11;
    const dvCalc = 11 - resto === 11 ? '0' : 11 - resto === 10 ? 'K' : String(11 - resto);
    return dvCalc === dvIngresado;
  }

  function formatearRut(rut) {
    const limpio = limpiarRut(rut);
    if (limpio.length < 2) return rut;
    const cuerpo = limpio.slice(0, -1);
    const dv = limpio.slice(-1);
    const cuerpoFmt = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${cuerpoFmt}-${dv}`;
  }

  // ---- Máscara y validación de RUT ----
  const inputRut = document.getElementById('rut');
  const rutStatus = document.getElementById('rutStatus');

  const actualizarEstadoRut = () => {
    if (!inputRut || !rutStatus) return;
    const val = inputRut.value.trim();
    if (!val) {
      rutStatus.textContent = '';
      inputRut.classList.remove('input--valido', 'input--invalido');
      return;
    }
    if (validarRut(val)) {
      rutStatus.textContent = '✓ RUT válido';
      rutStatus.className = 'cliente-form__rut-status cliente-form__rut-status--valido';
      inputRut.classList.remove('input--invalido');
      inputRut.classList.add('input--valido');
    } else {
      rutStatus.textContent = '✗ RUT inválido';
      rutStatus.className = 'cliente-form__rut-status cliente-form__rut-status--invalido';
      inputRut.classList.remove('input--valido');
      inputRut.classList.add('input--invalido');
    }
  };

  inputRut?.addEventListener('input', () => {
    // Aplicar máscara mientras escribe (sólo al salir del campo)
    actualizarEstadoRut();
  });

  inputRut?.addEventListener('blur', () => {
    if (inputRut.value.trim()) {
      inputRut.value = formatearRut(inputRut.value);
    }
    actualizarEstadoRut();
  });

  // Validar al cargar (modo edición)
  actualizarEstadoRut();

  // ---- Toggle campos por tipo_persona ----
  const selectTipo = document.getElementById('tipo');
  const grupoContacto = document.getElementById('grupoContacto');
  const inputContacto = document.getElementById('contacto');

  const actualizarVisibilidadContacto = () => {
    if (!selectTipo || !grupoContacto || !inputContacto) return;
    if (selectTipo.value === 'persona_juridica') {
      grupoContacto.hidden = false;
    } else {
      grupoContacto.hidden = true;
      inputContacto.value = '';
    }
  };

  selectTipo?.addEventListener('change', actualizarVisibilidadContacto);
  actualizarVisibilidadContacto();
})();

