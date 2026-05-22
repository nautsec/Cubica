import { IUsuarioRepository } from '../../domain/auth/IUsuarioRepository.js';
import { Usuario } from '../../domain/auth/Usuario.js';
import UsuarioModel from '../database/models/UsuarioModel.js';
import RolModel from '../database/models/RolModel.js';
import PermisoModel from '../database/models/PermisoModel.js';

const toEntity = (m) => new Usuario({
  id: m.id,
  nombre: m.nombre,
  email: m.email,
  passwordHash: m.passwordHash,
  rol: m.rol,
  activo: m.activo,
  ultimoAcceso: m.ultimoAcceso,
  creadoEn: m.creado_en,
  esSuperAdmin: m.esSuperAdmin,
  permisosRbac: m.permisosRbac || [],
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
    const model = await UsuarioModel.findOne({
      where: { email: email.toLowerCase().trim() },
      include: [{
        model: RolModel,
        as: 'rolesRbac',
        include: [{ model: PermisoModel, as: 'permisos' }],
      }],
    });

    if (!model) return null;

    // Aplanar permisos
    const permisosSet = new Set();
    if (model.rolesRbac) {
      model.rolesRbac.forEach((rol) => {
        if (rol.permisos) {
          rol.permisos.forEach((p) => permisosSet.add(p.codigo));
        }
      });
    }

    model.permisosRbac = Array.from(permisosSet);
    return toEntity(model);
  }

  async listar() {
    const rows = await UsuarioModel.findAll({ order: [['creado_en', 'ASC']] });
    return rows.map(toEntity);
  }
}
