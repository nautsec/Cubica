/**
 * empleado-prevision.js
 * Lógica del cliente para campos de previsión en formularios de empleado
 * Cúbica ERP - Módulo RRHH
 */

// ══════════════════════════════════════════════════════════════════════════
// CONSTANTES
// ══════════════════════════════════════════════════════════════════════════

const COTIZACION_BASE_AFP = 10.00;
const COTIZACION_MIN_SALUD = 7.00;

// ══════════════════════════════════════════════════════════════════════════
// ELEMENTOS DEL DOM
// ══════════════════════════════════════════════════════════════════════════

const radioFonasa = document.getElementById('tipoPrevisionFonasa');
const radioIsapre = document.getElementById('tipoPrevisionIsapre');
const camposIsapre = document.getElementById('camposIsapre');
const selectAfp = document.getElementById('afpId');
const comisionAfpDisplay = document.getElementById('comisionAfp');
const descuentoAfpDisplay = document.getElementById('descuentoAfp');
const selectIsapre = document.getElementById('isapreId');
const inputCotizacionIsapre = document.getElementById('cotizacionPactadaIsapre');
const inputPlanIsapre = document.getElementById('planIsapre');

// ══════════════════════════════════════════════════════════════════════════
// FUNCIONES DE CÁLCULO
// ══════════════════════════════════════════════════════════════════════════

/**
 * Obtiene la comisión de la AFP seleccionada desde el data attribute
 * @returns {number} - Comisión en porcentaje
 */
function obtenerComisionAfp() {
  if (!selectAfp || !selectAfp.value) return 0;
  
  const opcionSeleccionada = selectAfp.options[selectAfp.selectedIndex];
  const comision = opcionSeleccionada?.getAttribute('data-comision');
  
  return parseFloat(comision) || 0;
}

/**
 * Actualiza el display de comisión y descuento total AFP
 */
function actualizarDisplayAfp() {
  const comision = obtenerComisionAfp();
  const descuentoTotal = COTIZACION_BASE_AFP + comision;
  
  if (comisionAfpDisplay) {
    comisionAfpDisplay.textContent = `${comision.toFixed(2)}%`;
  }
  
  if (descuentoAfpDisplay) {
    descuentoAfpDisplay.textContent = `${descuentoTotal.toFixed(2)}%`;
  }
}

/**
 * Valida la cotización pactada de Isapre (mín 7%)
 * @param {number} cotizacion - Cotización en porcentaje
 * @returns {boolean}
 */
function validarCotizacionIsapre(cotizacion) {
  const num = parseFloat(cotizacion);
  return !isNaN(num) && num >= COTIZACION_MIN_SALUD;
}

/**
 * Actualiza validación visual del input de cotización Isapre
 */
function actualizarValidacionIsapre() {
  if (!inputCotizacionIsapre) return;
  
  const valor = inputCotizacionIsapre.value;
  
  if (valor === '') {
    inputCotizacionIsapre.classList.remove('input--valid', 'input--invalid');
    return;
  }
  
  if (validarCotizacionIsapre(valor)) {
    inputCotizacionIsapre.classList.remove('input--invalid');
    inputCotizacionIsapre.classList.add('input--valid');
  } else {
    inputCotizacionIsapre.classList.remove('input--valid');
    inputCotizacionIsapre.classList.add('input--invalid');
  }
}

// ══════════════════════════════════════════════════════════════════════════
// MANEJO DE TIPO DE PREVISIÓN
// ══════════════════════════════════════════════════════════════════════════

/**
 * Muestra u oculta los campos condicionales de Isapre
 */
function toggleCamposIsapre() {
  if (!camposIsapre) return;
  
  const esFonasa = radioFonasa?.checked;
  
  if (esFonasa) {
    camposIsapre.classList.remove('conditional-fields--visible');
    camposIsapre.style.display = 'none';
    
    // Limpiar y deshabilitar campos de Isapre
    if (selectIsapre) {
      selectIsapre.value = '';
      selectIsapre.removeAttribute('required');
    }
    if (inputPlanIsapre) {
      inputPlanIsapre.value = '';
      inputPlanIsapre.removeAttribute('required');
    }
    if (inputCotizacionIsapre) {
      inputCotizacionIsapre.value = '';
      inputCotizacionIsapre.removeAttribute('required');
      inputCotizacionIsapre.classList.remove('input--valid', 'input--invalid');
    }
  } else {
    camposIsapre.style.display = 'block';
    setTimeout(() => {
      camposIsapre.classList.add('conditional-fields--visible');
    }, 10);
    
    // Habilitar campos de Isapre
    if (selectIsapre) {
      selectIsapre.setAttribute('required', '');
    }
    if (inputPlanIsapre) {
      inputPlanIsapre.setAttribute('required', '');
    }
    if (inputCotizacionIsapre) {
      inputCotizacionIsapre.setAttribute('required', '');
      // Establecer valor por defecto 7% si está vacío
      if (!inputCotizacionIsapre.value) {
        inputCotizacionIsapre.value = COTIZACION_MIN_SALUD.toFixed(2);
      }
    }
  }
}

// ══════════════════════════════════════════════════════════════════════════
// EVENT LISTENERS
// ══════════════════════════════════════════════════════════════════════════

// Cambio en selección de AFP
if (selectAfp) {
  selectAfp.addEventListener('change', actualizarDisplayAfp);
  // Inicializar en carga
  actualizarDisplayAfp();
}

// Cambio en tipo de previsión (Fonasa/Isapre)
if (radioFonasa) {
  radioFonasa.addEventListener('change', toggleCamposIsapre);
}

if (radioIsapre) {
  radioIsapre.addEventListener('change', toggleCamposIsapre);
}

// Validación de cotización Isapre
if (inputCotizacionIsapre) {
  inputCotizacionIsapre.addEventListener('input', actualizarValidacionIsapre);
  inputCotizacionIsapre.addEventListener('blur', actualizarValidacionIsapre);
}

// ══════════════════════════════════════════════════════════════════════════
// INICIALIZACIÓN
// ══════════════════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  // Inicializar estado de campos Isapre
  toggleCamposIsapre();
  
  // Inicializar display AFP
  actualizarDisplayAfp();
  
  console.log('✅ empleado-prevision.js cargado correctamente');
});

// ══════════════════════════════════════════════════════════════════════════
// VALIDACIÓN DE FORMULARIO
// ══════════════════════════════════════════════════════════════════════════

const formEmpleado = document.querySelector('form.form-card');
if (formEmpleado) {
  formEmpleado.addEventListener('submit', (e) => {
    // Validar AFP
    if (selectAfp && !selectAfp.value) {
      e.preventDefault();
      alert('Debe seleccionar una AFP para el empleado');
      selectAfp.focus();
      return;
    }
    
    // Validar Isapre si está seleccionada
    if (radioIsapre?.checked) {
      if (selectIsapre && !selectIsapre.value) {
        e.preventDefault();
        alert('Debe seleccionar una Isapre');
        selectIsapre.focus();
        return;
      }
      
      if (inputPlanIsapre && !inputPlanIsapre.value.trim()) {
        e.preventDefault();
        alert('Debe ingresar el nombre del plan de Isapre');
        inputPlanIsapre.focus();
        return;
      }
      
      if (inputCotizacionIsapre) {
        const cotizacion = parseFloat(inputCotizacionIsapre.value);
        if (isNaN(cotizacion) || cotizacion < COTIZACION_MIN_SALUD) {
          e.preventDefault();
          alert(`La cotización pactada de Isapre debe ser al menos ${COTIZACION_MIN_SALUD}%`);
          inputCotizacionIsapre.focus();
          return;
        }
      }
    }
  });
}
