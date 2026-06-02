import { SequelizeFacturaRepository } from '../../infrastructure/repositories/SequelizeFacturaRepository.js';
import { SequelizeGastoRepository } from '../../infrastructure/repositories/SequelizeGastoRepository.js';
import { SequelizeLiquidacionRepository } from '../../infrastructure/repositories/SequelizeLiquidacionRepository.js';
import { SequelizeProductoRepository } from '../../infrastructure/repositories/SequelizeProductoRepository.js';
import { SequelizeProyectoRepository } from '../../infrastructure/repositories/SequelizeProyectoRepository.js';
import { SequelizeEmpleadoRepository } from '../../infrastructure/repositories/SequelizeEmpleadoRepository.js';
import { SequelizeConfiguracionRepository } from '../../infrastructure/repositories/SequelizeConfiguracionRepository.js';
import { ObtenerProyeccionFlujoCaja } from '../../application/contabilidad/ObtenerProyeccionFlujoCaja.js';
import PluginRegistry from '../../infrastructure/plugins/PluginRegistry.js';

const facturaRepo = new SequelizeFacturaRepository();
const gastoRepo = new SequelizeGastoRepository();
const liqRepo = new SequelizeLiquidacionRepository();
const productoRepo = new SequelizeProductoRepository();
const proyectoRepo = new SequelizeProyectoRepository();
const empleadoRepo = new SequelizeEmpleadoRepository();
const configRepo = new SequelizeConfiguracionRepository();

const obtenerProyeccion = new ObtenerProyeccionFlujoCaja(facturaRepo, gastoRepo, liqRepo);

export const index = async (req, res) => {
  const ahora = new Date();
  const mesActual = ahora.getMonth() + 1;
  const anioActual = ahora.getFullYear();

  // 1. Datos Financieros del Mes
  const [facturas, gastos, proyeccion] = await Promise.all([
    facturaRepo.listar({ mes: mesActual, anio: anioActual }),
    gastoRepo.listar({ mes: mesActual, anio: anioActual }),
    obtenerProyeccion.ejecutar()
  ]);

  const ingresosMes = facturas
    .filter(f => f.estado === 'pagado')
    .reduce((sum, f) => sum + f.calcularTotal(), 0);

  const egresosMes = gastos
    .reduce((sum, g) => sum + g.montoTotal, 0);

  const pendientesCobro = facturas
    .filter(f => f.estado === 'pendiente' || f.estado === 'vencido')
    .reduce((sum, f) => sum + f.calcularTotal(), 0);

  // 2. Datos Operativos
  const [productos, proyectos, empleados] = await Promise.all([
    productoRepo.listar(),
    proyectoRepo.listar({ estado: 'activo' }),
    empleadoRepo.listar({ estado: 'activo' })
  ]);

  const bajoStock = productos.filter(p => p.stockActual <= p.stockMinimo).length;

  // 3. Alertas de Folios (Facto)
  const folioAlerts = [];
  try {
    const plugin = await PluginRegistry.getPlugin(configRepo);
    if (plugin) {
      const resFolios = await plugin.consultarFoliosDisponibles();
      if (resFolios.success) {
        // Map Facto IDs to labels
        const dteLabels = { 2: 'Facturas', 37: 'Boletas', 4: 'Guías', 16: 'N. Crédito', 17: 'N. Débito' };
        
        resFolios.summary.forEach(auth => {
          if (auth.remaining < 50) { // Alerta bajo 50 folios
            folioAlerts.push({
              tipo: dteLabels[auth.dteType] || `DTE ${auth.dteType}`,
              restantes: auth.remaining,
              vencimiento: auth.expirationDate
            });
          }
        });
      }
    }
  } catch (e) {
    console.warn('[Dashboard] No se pudieron consultar folios:', e.message);
  }

  res.render('dashboard', {
    title: 'Resumen Ejecutivo',
    breadcrumb: [{ label: 'Dashboard', href: '/dashboard' }],
    metrics: {
      financiero: {
        ingresosMes,
        egresosMes,
        pendientesCobro,
        proyeccion
      },
      operativo: {
        bajoStock,
        proyectosActivos: proyectos.length,
        colaboradoresActivos: empleados.length
      },
      counts: {
        facturasVencidas: facturas.filter(f => f.estado === 'vencido').length
      }
    },
    folioAlerts
  });
};
