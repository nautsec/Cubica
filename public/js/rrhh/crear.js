// Cálculo de líquido estimado en tiempo real
const sueldoInput = document.getElementById('sueldoBase');
const tipoContratoSelect = document.getElementById('tipoContrato');
const liquidoEl = document.getElementById('liquidoEstimado');

const calcularLiquido = () => {
  const sueldo = Number(sueldoInput?.value) || 0;
  const tipo = tipoContratoSelect?.value;

  if (!liquidoEl) return;

  if (sueldo <= 0) {
    liquidoEl.textContent = '—';
    return;
  }

  if (tipo === 'honorarios') {
    liquidoEl.textContent = 'Sin descuentos (honorarios)';
    return;
  }

  const liquido = Math.round(sueldo * 0.83);
  liquidoEl.textContent = liquido.toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  });
}

sueldoInput?.addEventListener('input', calcularLiquido);
tipoContratoSelect?.addEventListener('change', calcularLiquido);

// Inicializar si hay valores precargados (editar)
calcularLiquido();

// Toggle visibilidad campos Isapre
document.querySelectorAll('input[name="tipoPrevision"]').forEach((radio) => {
  radio?.addEventListener('change', (e) => {
    const camposIsapre = document.getElementById('camposIsapre');
    if (camposIsapre) {
      camposIsapre.style.display = e.target.value === 'isapre' ? 'block' : 'none';
    }
  });
});
