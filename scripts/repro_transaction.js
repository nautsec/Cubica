import 'dotenv/config';
import sequelize from '../src/infrastructure/database/connection.js';
import { SequelizeProductoRepository } from '../src/infrastructure/repositories/SequelizeProductoRepository.js';
import { SequelizeMovimientoRepository } from '../src/infrastructure/repositories/SequelizeMovimientoRepository.js';
import ProductoModel from '../src/infrastructure/database/models/ProductoModel.js';
import MovimientoStockModel from '../src/infrastructure/database/models/MovimientoStockModel.js';

async function reproduce() {
  const productoRepo = new SequelizeProductoRepository();
  const movimientoRepo = new SequelizeMovimientoRepository();

  console.log('--- Configurando datos de prueba ---');
  // Limpiar/Crear un producto inicial
  const productoOriginal = await productoRepo.guardar({
    nombre: 'Producto Test Transaccion',
    unidad: 'unidad',
    precioCompra: 1000,
    precioVenta: 2000,
    stockActual: 10,
    stockMinimo: 5,
    activo: true
  });

  console.log(`Producto creado: ${productoOriginal.id} - ${productoOriginal.nombre}`);

  try {
    await sequelize.transaction(async (t) => {
      console.log('Iniciando transacción...');

      // 1. Intentar actualizar el nombre del producto
      console.log('Actualizando producto...');
      productoOriginal.nombre = 'NOMBRE ACTUALIZADO';
      await productoRepo.guardar(productoOriginal); // ESTO DEBERÍA FALLAR AL NO USAR LA TRANSACCIÓN SI QUEREMOS ATOMICIDAD

      // 2. Intentar crear un movimiento INVÁLIDO (sin productoId) para forzar error
      console.log('Intentando crear movimiento inválido...');
      await movimientoRepo.guardar({
        tipo: 'entrada',
        cantidad: 5,
        stockAnterior: 10,
        stockResultante: 15
        // Falla por falta de productoId
      });
    });
  } catch (error) {
    console.log('Error capturado (esperado):', error.message);
  }

  // Verificar si el producto se actualizó a pesar del error en la transacción
  const productoFinal = await productoRepo.buscarPorId(productoOriginal.id);
  console.log('--- Verificación Final ---');
  console.log('Nombre final del producto:', productoFinal.nombre);

  if (productoFinal.nombre === 'NOMBRE ACTUALIZADO') {
    console.error('ERROR: El producto se actualizó a pesar de que la transacción falló. El repositorio no está usando la transacción.');
  } else {
    console.log('ÉXITO: El producto no se actualizó. La transacción funcionó correctamente (esto no debería pasar antes de los cambios).');
  }

  // Limpieza
  await ProductoModel.destroy({ where: { id: productoOriginal.id } });
  await sequelize.close();
}

reproduce().catch(err => {
  console.error('Error en el script:', err);
  process.exit(1);
});
