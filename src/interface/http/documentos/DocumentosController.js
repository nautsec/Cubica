import { ListarDocumentos } from '../../../application/documentos/ListarDocumentos.js';
import { ObtenerDocumento } from '../../../application/documentos/ObtenerDocumento.js';
import { SequelizeDocumentoRepository } from '../../../infrastructure/repositories/SequelizeDocumentoRepository.js';

const documentoRepo = new SequelizeDocumentoRepository();
const listarDocumentos = new ListarDocumentos(documentoRepo);
const obtenerDocumento = new ObtenerDocumento(documentoRepo);

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Documentos', href: '/documentos' },
];

const TIPO_LABEL = {
  factura: 'Factura',
  boleta: 'Boleta',
  cotizacion: 'Cotización',
  orden_compra: 'Orden de Compra',
  liquidacion_sueldo: 'Liquidación Sueldo',
};

const TIPO_HREF = {
  factura: (d) => `/facturacion/${d.referenciaId}`,
  boleta: (d) => `/boletas/${d.referenciaId}`,
  cotizacion: (d) => `/clientes/cotizaciones/${d.referenciaId}`,
  orden_compra: (d) => `/ordenes-compra/${d.referenciaId}`,
  liquidacion_sueldo: (d) => `/rrhh/liquidaciones/${d.referenciaId}`,
};

// ── Lista de documentos generados ────────────────────────────────────────────

export const lista = async (req, res) => {
  try {
    const { tipo, page } = req.query;
    const currentPage = Math.max(1, Number(page) || 1);
    const limit = 50;

    const documentos = await listarDocumentos.ejecutar({
      tipo: tipo || undefined,
      page: currentPage,
      limit,
    });

    const documentosVm = documentos.map((d) => ({
      ...d,
      tipoLabel: TIPO_LABEL[d.tipo] ?? d.tipo,
      hrefOrigen: TIPO_HREF[d.tipo]?.(d) ?? null,
      fechaFormateada: new Date(d.generadoEn).toLocaleString('es-CL', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      }),
    }));

    res.render('documentos/lista', {
      title: 'Documentos Generados',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/documentos' }],
      documentos: documentosVm,
      filtroTipo: tipo ?? '',
      tiposDisponibles: Object.entries(TIPO_LABEL).map(([value, label]) => ({ value, label })),
      currentPage,
      hasMas: documentos.length === limit,
    });
  } catch (err) {
    console.error('[documentos/lista]', err.message);
    res.status(500).render('error', { title: 'Error', mensaje: err.message });
  }
};

// ── Ver documento guardado (reproduce el HTML) ───────────────────────────────

export const ver = async (req, res) => {
  try {
    const documento = await obtenerDocumento.ejecutar(req.params.id);
    if (!documento) {
      return res.status(404).render('404', { title: 'Documento no encontrado', breadcrumb: BREADCRUMB_BASE });
    }
    // Devolver el HTML original guardado
    res.send(documento.contenidoHtml);
  } catch (err) {
    console.error('[documentos/ver]', err.message);
    res.status(500).send(
      `<pre style="font-family:monospace;color:red;padding:1rem">Error al recuperar el documento:\n${err.message}</pre>`
    );
  }
};
