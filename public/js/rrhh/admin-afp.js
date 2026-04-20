/**
 * admin-afp.js
 * Lógica del cliente para administración de AFP
 * Cúbica ERP - Módulo RRHH
 */

// ══════════════════════════════════════════════════════════════════════════
// FUNCIONES DE UTILIDAD
// ══════════════════════════════════════════════════════════════════════════

/**
 * Calcula el descuento total AFP (10% + comisión)
 * @param {number} comision - Comisión en porcentaje
 * @returns {string} - Total formateado
 */
function calcularDescuentoTotal(comision) {
  const total = 10 + parseFloat(comision || 0);
  return total.toFixed(2) + '%';
}

/**
 * Valida el código AFP (solo mayúsculas, sin espacios, máx 10 chars)
 * @param {string} codigo - Código a validar
 * @returns {boolean}
 */
function validarCodigoAfp(codigo) {
  return /^[A-Z0-9]{1,10}$/.test(codigo);
}

/**
 * Valida la comisión AFP (entre 0 y 5%)
 * @param {number} comision - Comisión a validar
 * @returns {boolean}
 */
function validarComision(comision) {
  const num = parseFloat(comision);
  return !isNaN(num) && num >= 0 && num <= 5;
}

// ══════════════════════════════════════════════════════════════════════════
// BUSCADOR EN TABLA
// ══════════════════════════════════════════════════════════════════════════

const buscador = document.getElementById('buscador');
if (buscador) {
  buscador.addEventListener('input', (e) => {
    const termino = e.target.value.toLowerCase().trim();
    const filas = document.querySelectorAll('.data-table__row[data-search]');
    
    filas.forEach((fila) => {
      const contenido = fila.getAttribute('data-search') || '';
      if (contenido.includes(termino)) {
        fila.style.display = '';
      } else {
        fila.style.display = 'none';
      }
    });
  });
}

// ══════════════════════════════════════════════════════════════════════════
// FORMULARIO AFP - CREAR/EDITAR
// ══════════════════════════════════════════════════════════════════════════

const formAfp = document.getElementById('formAfp');
if (formAfp) {
  const inputCodigo = document.getElementById('codigo');
  const inputComision = document.getElementById('comision');
  const descuentoTotal = document.getElementById('descuentoTotal');
  
  // Convertir código a mayúsculas automáticamente
  if (inputCodigo) {
    inputCodigo.addEventListener('input', (e) => {
      e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    });
  }
  
  // Actualizar descuento total en tiempo real
  if (inputComision && descuentoTotal) {
    inputComision.addEventListener('input', (e) => {
      const comision = e.target.value;
      descuentoTotal.textContent = calcularDescuentoTotal(comision);
      
      // Validación visual
      if (validarComision(comision)) {
        inputComision.classList.remove('input--invalid');
        inputComision.classList.add('input--valid');
      } else {
        inputComision.classList.remove('input--valid');
        inputComision.classList.add('input--invalid');
      }
    });
  }
  
  // Validar formulario antes de enviar
  formAfp.addEventListener('submit', (e) => {
    const codigo = inputCodigo?.value.trim();
    const comision = inputComision?.value;
    
    let errores = [];
    
    if (codigo && !validarCodigoAfp(codigo)) {
      errores.push('El código AFP debe contener solo mayúsculas y números (máx. 10 caracteres)');
    }
    
    if (comision && !validarComision(comision)) {
      errores.push('La comisión debe estar entre 0% y 5%');
    }
    
    if (errores.length > 0) {
      e.preventDefault();
      alert('Errores en el formulario:\n\n' + errores.join('\n'));
    }
  });
  
  // Botón desactivar AFP
  const btnDesactivar = document.getElementById('btnDesactivar');
  if (btnDesactivar) {
    btnDesactivar.addEventListener('click', () => {
      const confirmacion = confirm(
        '¿Está seguro de desactivar esta AFP?\n\n' +
        'Los empleados afiliados no podrán generar nuevas liquidaciones hasta que se asigne una AFP activa.'
      );
      
      if (confirmacion) {
        const estadoSelect = document.getElementById('estado');
        if (estadoSelect) {
          estadoSelect.value = 'inactiva';
          formAfp?.submit();
        }
      }
    });
  }
}

// ══════════════════════════════════════════════════════════════════════════
// LOG DE INICIALIZACIÓN
// ══════════════════════════════════════════════════════════════════════════

console.log('✅ admin-afp.js cargado correctamente');
