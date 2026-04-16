import { IUsuarioRepository } from '../../domain/auth/IUsuarioRepository.js';
import { Usuario } from '../../domain/auth/Usuario.js';
import UsuarioModel from '../database/models/UsuarioModel.js';

const toEntity = (m) => new Usuario({
  id: m.id,
  nombre: m.nombre,
  email: m.email,
  passwordHash: m.passwordHash,
  rol: m.rol,
  activo: m.activo,
  ultimoAcceso: m.ultimoAcceso,
  creadoEn: m.creado_en,
});

export class SequelizeUsuarioRepository extends IUsuarioRepository {
  async guardar(usuario) {
    if (usuario.id) {
      await UsuarioModel.update({
        nombre: usuario.nombre,
        email: usuario.email,
        passwordHash: usuario.passwordHash,
        rol: usuario.rol,
        activo: usuario.activo,
        ultimoAcceso: usuario.ultimoAcceso,
      }, { where: { id: usuario.id } });
      return usuario;
    }
    const created = await UsuarioModel.create({
      nombre: usuario.nombre,
      email: usuario.email,
      passwordHash: usuario.passwordHash,
      rol: usuario.rol,
      activo: usuario.activo,
    });
    usuario.id = created.id;
    return usuario;
  }

  async buscarPorId(id) {
    const m = await UsuarioModel.findByPk(id);
    return m ? toEntity(m) : null;
  }

  async buscarPorEmail(email) {
    const m = await UsuarioModel.findOne({ where: { email: email.toLowerCase().trim() } });
    return m ? toEntity(m) : null;
  }

  async listar() {
    const rows = await UsuarioModel.findAll({ order: [['creado_en', 'ASC']] });
    return rows.map(toEntity);
  }
}
