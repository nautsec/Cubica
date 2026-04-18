/**
 * crear-activo-fijo.js — Módulo ESM cliente
 * Calcula y muestra la cuota de depreciación mensual estimada en tiempo real.
 * Sin variables globales. Sin innerHTML con datos del usuario.
 */
(function iniciarFormActivoFijo() {
  const campoValorCompra = document.getElementById('valorCompra');
  const campoValorResidual = document.getElementById('valorResidual');
  const campoVidaUtil = document.getElementById('vidaUtilMeses');
  const campoMetodo = document.getElementById('metodoDepreciacion');
  const preview = document.getElementById('activo-preview');
  const previewCuota = document.getElementById('preview-cuota');
  const hintVidaUtil = document.getElementById('vida-util-hint');

  if (!campoValorCompra || !campoVidaUtil) return;

  function calcularCuotaLineal(valorCompra, valorResidual, vidaUtil) {
    if (vidaUtil <= 0) return 0;
    return Math.round((valorCompra - valorResidual) / vidaUtil);
  }

  function calcularCuotaAcelerada(valorCompra, valorResidual, vidaUtil) {
    if (vidaUtil <= 0) return 0;
    const tasa = 2 / vidaUtil;
    const valorLibro = valorCompra - valorResidual;
    return Math.min(Math.round(tasa * valorLibro), valorLibro);
  }

  function actualizarPreview() {
    const valorCompra = Number(campoValorCompra.value) || 0;
    const valorResidual = Number(campoValorResidual?.value) || 0;
    const vidaUtil = Number(campoVidaUtil.value) || 0;
    const metodo = campoMetodo?.value ?? 'lineal';

    // Hint de vida útil en años
    if (hintVidaUtil && vidaUtil > 0) {
      const anios = Math.floor(vidaUtil / 12);
      const meses = vidaUtil % 12;
      const partes = [];
      if (anios > 0) partes.push(`${anios} año${anios !== 1 ? 's' : ''}`);
      if (meses > 0) partes.push(`${meses} mes${meses !== 1 ? 'es' : ''}`);
      hintVidaUtil.textContent = partes.join(' y ');
    } else if (hintVidaUtil) {
      hintVidaUtil.textContent = '';
    }

    if (valorCompra <= 0 || vidaUtil <= 0) {
      preview?.setAttribute('hidden', '');
      return;
    }

    const cuota =
      metodo === 'acelerada'
        ? calcularCuotaAcelerada(valorCompra, valorResidual, vidaUtil)
        : calcularCuotaLineal(valorCompra, valorResidual, vidaUtil);

    if (previewCuota) {
      previewCuota.textContent = cuota.toLocaleString('es-CL', {
        style: 'currency',
        currency: 'CLP',
        maximumFractionDigits: 0,
      });
    }
    preview?.removeAttribute('hidden');
  }

  campoValorCompra?.addEventListener('input', actualizarPreview);
  campoValorResidual?.addEventListener('input', actualizarPreview);
  campoVidaUtil?.addEventListener('input', actualizarPreview);
  campoMetodo?.addEventListener('change', actualizarPreview);
})();
