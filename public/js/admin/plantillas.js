(() => {
  'use strict';

  // ── Plantilla base de factura (HTML listo para imprimir) ──────────────────
  const PLANTILLA_BASE_FACTURA = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Factura <%= factura.numero %></title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; font-size: 12px; color: #222; padding: 2rem; }
    .doc { max-width: 800px; margin: 0 auto; }
    .doc__header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; border-bottom: 2px solid #1a56db; padding-bottom: 1rem; }
    .doc__empresa-nombre { font-size: 18px; font-weight: bold; color: #1a56db; }
    .doc__empresa-detalle { font-size: 11px; color: #555; margin-top: 4px; line-height: 1.5; }
    .doc__folio { text-align: right; }
    .doc__folio-numero { font-size: 22px; font-weight: bold; color: #1a56db; }
    .doc__folio-tipo { font-size: 11px; color: #555; text-transform: uppercase; letter-spacing: 0.05em; }
    .doc__cliente { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 1rem; margin-bottom: 1.5rem; }
    .doc__cliente-label { font-size: 10px; text-transform: uppercase; color: #888; letter-spacing: 0.05em; margin-bottom: 4px; }
    .doc__cliente-nombre { font-weight: bold; font-size: 14px; }
    .doc__fechas { display: flex; gap: 2rem; margin-bottom: 1.5rem; }
    .doc__fecha-item label { font-size: 10px; text-transform: uppercase; color: #888; display: block; }
    .doc__fecha-item span { font-weight: bold; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 1.5rem; }
    thead th { background: #1a56db; color: white; padding: 8px 12px; text-align: left; font-size: 11px; text-transform: uppercase; }
    tbody tr:nth-child(even) { background: #f8fafc; }
    tbody td { padding: 8px 12px; border-bottom: 1px solid #e2e8f0; }
    .text-right { text-align: right; }
    .doc__totales { display: flex; justify-content: flex-end; margin-bottom: 1.5rem; }
    .doc__totales-tabla { width: 280px; }
    .doc__totales-tabla tr td { padding: 4px 8px; }
    .doc__totales-tabla tr td:last-child { text-align: right; font-weight: bold; }
    .doc__total-final td { border-top: 2px solid #1a56db; font-size: 14px; color: #1a56db; }
    .doc__notas { font-size: 11px; color: #666; border-top: 1px solid #e2e8f0; padding-top: 1rem; }
    .doc__footer { margin-top: 2rem; font-size: 10px; color: #aaa; text-align: center; }
  </style>
</head>
<body>
  <div class="doc">
    <div class="doc__header">
      <div>
        <div class="doc__empresa-nombre"><%= empresa.nombre %></div>
        <div class="doc__empresa-detalle">
          RUT: <%= empresa.rut %><br>
          Giro: <%= empresa.giro %><br>
          <%= empresa.direccion %>, <%= empresa.comuna %>, <%= empresa.ciudad %><br>
          <%= empresa.email %>
        </div>
      </div>
      <div class="doc__folio">
        <div class="doc__folio-tipo">Factura</div>
        <div class="doc__folio-numero"><%= factura.numero %></div>
      </div>
    </div>

    <div class="doc__cliente">
      <div class="doc__cliente-label">Cliente</div>
      <div class="doc__cliente-nombre"><%= factura.clienteNombre %></div>
    </div>

    <div class="doc__fechas">
      <div class="doc__fecha-item">
        <label>Fecha emisión</label>
        <span><%= factura.fechaEmision %></span>
      </div>
      <div class="doc__fecha-item">
        <label>Vencimiento</label>
        <span><%= factura.fechaVencimiento %></span>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Descripción</th>
          <th class="text-right">Cantidad</th>
          <th class="text-right">Precio unitario</th>
          <th class="text-right">Total</th>
        </tr>
      </thead>
      <tbody>
        <% items.forEach(function(item) { %>
        <tr>
          <td><%= item.descripcion %></td>
          <td class="text-right"><%= item.cantidad %></td>
          <td class="text-right"><%= (item.precioUnitario).toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }) %></td>
          <td class="text-right"><%= (item.cantidad * item.precioUnitario).toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }) %></td>
        </tr>
        <% }); %>
      </tbody>
    </table>

    <div class="doc__totales">
      <table class="doc__totales-tabla">
        <tr><td>Subtotal</td><td><%= subtotal.toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }) %></td></tr>
        <tr><td>IVA (19%)</td><td><%= iva.toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }) %></td></tr>
        <tr class="doc__total-final"><td><strong>Total</strong></td><td><strong><%= total.toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }) %></strong></td></tr>
      </table>
    </div>

    <% if (factura.notas) { %>
    <div class="doc__notas"><strong>Notas:</strong> <%= factura.notas %></div>
    <% } %>

    <div class="doc__footer">Documento emitido por <%= empresa.nombre %> · RUT <%= empresa.rut %></div>
  </div>
</body>
</html>`;

  // ── Botón "Cargar plantilla base" ─────────────────────────────────────────
  const btnBase = document.getElementById('btn-plantilla-base');
  const textarea = document.getElementById('contenidoEjs');

  btnBase?.addEventListener('click', () => {
    if (textarea?.value?.trim()) {
      if (!confirm('El editor ya tiene contenido. ¿Reemplazarlo con la plantilla base de factura?')) return;
    }
    if (textarea) textarea.value = PLANTILLA_BASE_FACTURA;
  });

  // ── Vista previa en línea ─────────────────────────────────────────────────
  const btnPreview = document.getElementById('btn-preview');
  const iframe = document.getElementById('iframePreview');
  const placeholder = document.getElementById('previewPlaceholder');

  async function actualizarPreview() {
    if (!textarea || !iframe) return;
    const contenido = textarea.value;
    if (!contenido.trim()) return;

    btnPreview.textContent = '↻ Cargando…';
    btnPreview.disabled = true;

    try {
      const resp = await fetch('/admin/plantillas/preview-live', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ contenidoEjs: contenido }),
      });
      const html = await resp.text();
      iframe.srcdoc = html;
      if (placeholder) placeholder.style.display = 'none';
      iframe.style.display = '';
    } catch (err) {
      iframe.srcdoc = `<pre style="color:red;padding:1rem">Error de conexión:\n${err.message}</pre>`;
      if (placeholder) placeholder.style.display = 'none';
      iframe.style.display = '';
    } finally {
      btnPreview.textContent = '↻ Actualizar vista previa';
      btnPreview.disabled = false;
    }
  }

  btnPreview?.addEventListener('click', actualizarPreview);

  // Confirmación antes de establecer plantilla como default ───────────────
  document.querySelectorAll('.inline-form[data-confirm]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      const msg = form.dataset.confirm ?? '¿Confirmar esta acción?';
      if (!confirm(msg)) {
        e.preventDefault();
      }
    });
  });
})();
