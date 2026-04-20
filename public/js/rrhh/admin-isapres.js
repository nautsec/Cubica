/**
 * admin-isapres.js
 * Lógica del cliente para administración de Isapres
 * Cúbica ERP - Módulo RRHH
 */

// ══════════════════════════════════════════════════════════════════════════
// FUNCIONES DE UTILIDAD
// ══════════════════════════════════════════════════════════════════════════

/**
 * Valida el código Isapre (sin caracteres especiales, máx 10 chars)
 * @param {string} codigo - Código a validar
 * @returns {boolean}
 */
function validarCodigoIsapre(codigo) {
  return /^[A-Z0-9\s]{1,10}$/i.test(codigo);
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
// FORMULARIO ISAPRE - CREAR/EDITAR
// ══════════════════════════════════════════════════════════════════════════

const formIsapre = document.getElementById('formIsapre');
if (formIsapre) {
  const inputCodigo = document.getElementById('codigo');
  const inputNombre = document.getElementById('nombre');
  
  // Validar formulario antes de enviar
  formIsapre.addEventListener('submit', (e) => {
    const codigo = inputCodigo?.value.trim();
    const nombre = inputNombre?.value.trim();
    
    let errores = [];
    
    if (!codigo) {
      errores.push('El código de la Isapre es obligatorio');
    } else if (!validarCodigoIsapre(codigo)) {
      errores.push('El código debe contener solo letras y números (máx. 10 caracteres)');
    }
    
    if (!nombre) {
      errores.push('El nombre de la Isapre es obligatorio');
    } else if (nombre.length > 100) {
      errores.push('El nombre no puede superar los 100 caracteres');
    }
    
    if (errores.length > 0) {
      e.preventDefault();
      alert('Errores en el formulario:\n\n' + errores.join('\n'));
    }
  });
  
  // Botón desactivar Isapre
  const btnDesactivar = document.getElementById('btnDesactivar');
  if (btnDesactivar) {
    btnDesactivar.addEventListener('click', () => {
      const confirmacion = confirm(
        '¿Está seguro de desactivar esta Isapre?\n\n' +
        'Los empleados afiliados no podrán generar nuevas liquidaciones hasta que se asigne una Isapre activa.'
      );
      
      if (confirmacion) {
        const estadoSelect = document.getElementById('estado');
        if (estadoSelect) {
          estadoSelect.value = 'inactiva';
          formIsapre?.submit();
        }
      }
    });
  }
}

// ══════════════════════════════════════════════════════════════════════════
// LOG DE INICIALIZACIÓN
// ══════════════════════════════════════════════════════════════════════════

console.log('✅ admin-isapres.js cargado correctamente');
