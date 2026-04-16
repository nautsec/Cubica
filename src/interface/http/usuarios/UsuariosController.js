import UsuarioModel from '../../../infrastructure/database/models/UsuarioModel.js';

export async function lista(_req, res) {
  const usuarios = await UsuarioModel.findAll({
    attributes: ['id', 'nombre', 'email', 'rol', 'activo', 'ultimoAcceso'],
    order: [['nombre', 'ASC']],
  });

  res.render('usuarios/lista', {
    title: 'Usuarios',
    breadcrumb: [{ label: 'Usuarios', href: '/usuarios' }],
    usuarios,
  });
}
