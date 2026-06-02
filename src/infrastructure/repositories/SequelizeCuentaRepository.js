import { ICuentaRepository } from '../../domain/contabilidad/ICuentaRepository.js';
import { CuentaContable } from '../../domain/contabilidad/CuentaContable.js';
import CuentaContableModel from '../database/models/CuentaContableModel.js';

export class SequelizeCuentaRepository extends ICuentaRepository {
  #toEntity(model) {
    return new CuentaContable(model.toJSON());
  }

  async guardar(cuenta) {
    if (cuenta.id) {
      const [, [updated]] = await CuentaContableModel.update(
        {
          codigo: cuenta.codigo,
          nombre: cuenta.nombre,
          tipo: cuenta.tipo,
          naturaleza: cuenta._naturaleza,
          nivel: cuenta.nivel,
          codigoPadre: cuenta.codigoPadre,
          esDetalle: cuenta.esDetalle,
          activa: cuenta.activa,
        },
        { where: { id: cuenta.id }, returning: true }
      );
      return this.#toEntity(updated);
    }
    const created = await CuentaContableModel.create({
      codigo: cuenta.codigo,
      nombre: cuenta.nombre,
      tipo: cuenta.tipo,
      naturaleza: cuenta._naturaleza,
      nivel: cuenta.nivel,
      codigoPadre: cuenta.codigoPadre,
      esDetalle: cuenta.esDetalle,
      activa: cuenta.activa,
    });
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await CuentaContableModel.findByPk(id);
    return model ? this.#toEntity(model) : null;
  }

  async buscarPorCodigo(codigo) {
    const model = await CuentaContableModel.findOne({ where: { codigo } });
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.soloDetalle) where.esDetalle = true;
    if (filtros.tipo) where.tipo = filtros.tipo;
    if (typeof filtros.activa === 'boolean') where.activa = filtros.activa;

    const rows = await CuentaContableModel.findAll({
      where,
      order: [['codigo', 'ASC']],
    });
    return rows.map((r) => this.#toEntity(r));
  }

  async listarPorPadre(codigoPadre) {
    const rows = await CuentaContableModel.findAll({
      where: { codigoPadre },
      order: [['codigo', 'ASC']],
    });
    return rows.map((r) => this.#toEntity(r));
  }

  async guardarVarias(cuentas) {
    for (const c of cuentas) {
      await CuentaContableModel.findOrCreate({
        where: { codigo: c.codigo },
        defaults: {
          nombre: c.nombre,
          tipo: c.tipo,
          naturaleza: c._naturaleza,
          nivel: c.nivel,
          codigoPadre: c.codigoPadre,
          esDetalle: c.esDetalle,
          activa: c.activa,
        },
      });
    }
  }
}
