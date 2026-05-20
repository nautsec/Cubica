import UsuarioModel from '../../../infrastructure/database/models/UsuarioModel.js';
import bcrypt from 'bcrypt';

export async function lista(req, res) {
  const { activo } = req.query;
  const where = {};
  if (activo === 'true') where.activo = true;
  if (activo === 'false') where.activo = false;

  const usuarios = await UsuarioModel.findAll({
    where,
    attributes: ['id', 'nombre', 'email', 'rol', 'activo', 'ultimoAcceso'],
    order: [['nombre', 'ASC']],
  });

  const allUsuarios = await UsuarioModel.findAll({ attributes: ['activo'] });
  const resumen = {
    total: allUsuarios.length,
    activos: allUsuarios.filter(u => u.activo).length,
    inactivos: allUsuarios.filter(u => !u.activo).length
  };

  res.render('usuarios/lista', {
    title: 'Usuarios',
    breadcrumb: [{ label: 'Usuarios', href: '/usuarios' }],
    usuarios,
    resumen,
    filtroActivo: activo ?? '',
  });
}

export function formularioCrear(_req, res) {
  res.render('usuarios/crear', {
    title: 'Nuevo Usuario',
    breadcrumb: [
      { label: 'Usuarios', href: '/usuarios' },
      { label: 'Nuevo', href: '/usuarios/nuevo' },
    ],
  });
}

export async function crear(req, res) {
  try {
    const { nombre, email, password, rol, activo } = req.body;

    // Validaciones
    if (!nombre || !email || !password || !rol) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    // Verificar email único
    const existente = await UsuarioModel.findOne({ where: { email } });
    if (existente) {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }

    // Hash de contraseña
    const passwordHash = await bcrypt.hash(password, 12);

    // Crear usuario
    await UsuarioModel.create({
      nombre,
      email,
      passwordHash,
      rol,
      activo: activo === 'true' || activo === true,
    });

    res.redirect('/usuarios');
  } catch (error) {
    console.error('[UsuariosController] Error al crear usuario:', error);
    res.status(500).json({ error: 'Error al crear usuario' });
  }
}

export async function formularioEditar(req, res) {
  try {
    const { id } = req.params;
    const usuario = await UsuarioModel.findByPk(id, {
      attributes: ['id', 'nombre', 'email', 'rol', 'activo', 'ultimoAcceso'],
    });

    if (!usuario) {
      return res.status(404).send('Usuario no encontrado');
    }

    res.render('usuarios/editar', {
      title: `Editar Usuario: ${usuario.nombre}`,
      breadcrumb: [
        { label: 'Usuarios', href: '/usuarios' },
        { label: 'Editar', href: `/usuarios/${id}/editar` },
      ],
      usuario,
    });
  } catch (error) {
    console.error('[UsuariosController] Error al cargar formulario editar:', error);
    res.status(500).send('Error al cargar formulario');
  }
}

export async function actualizar(req, res) {
  try {
    const { id } = req.params;
    const { nombre, email, password, rol, activo } = req.body;

    const usuario = await UsuarioModel.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Verificar email único (excepto el actual)
    if (email !== usuario.email) {
      const existente = await UsuarioModel.findOne({ where: { email } });
      if (existente) {
        return res.status(400).json({ error: 'El email ya está registrado' });
      }
    }

    // Actualizar campos
    usuario.nombre = nombre;
    usuario.email = email;
    usuario.rol = rol;
    usuario.activo = activo === 'true' || activo === true;

    // Solo actualizar contraseña si se proporcionó una nueva
    if (password && password.trim()) {
      usuario.passwordHash = await bcrypt.hash(password, 12);
    }

    await usuario.save();
    res.redirect('/usuarios');
  } catch (error) {
    console.error('[UsuariosController] Error al actualizar usuario:', error);
    res.status(500).json({ error: 'Error al actualizar usuario' });
  }
}

export async function eliminar(req, res) {
  try {
    const { id } = req.params;
    
    // No permitir eliminar el usuario actual (desde res.locals)
    if (res.locals.usuario && res.locals.usuario.id === parseInt(id)) {
      return res.status(400).json({ error: 'No puedes eliminar tu propio usuario' });
    }

    const usuario = await UsuarioModel.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    await usuario.destroy();
    res.redirect('/usuarios');
  } catch (error) {
    console.error('[UsuariosController] Error al eliminar usuario:', error);
    res.status(500).json({ error: 'Error al eliminar usuario' });
  }
}

export function formularioCambiarPassword(req, res) {
  res.render('usuarios/cambiar-password', {
    title: 'Cambiar Contraseña',
    breadcrumb: [
      { label: 'Mi Perfil', href: '/usuarios/perfil' },
      { label: 'Cambiar Contraseña', href: '/usuarios/cambiar-password' },
    ],
  });
}

export async function cambiarPassword(req, res) {
  try {
    const { passwordActual, passwordNueva, passwordConfirmar } = req.body;

    // Validaciones básicas
    if (!passwordActual || !passwordNueva || !passwordConfirmar) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    if (passwordNueva !== passwordConfirmar) {
      return res.status(400).json({ error: 'Las contraseñas nuevas no coinciden' });
    }

    if (passwordNueva.length < 8) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
    }

    // Obtener usuario actual desde res.locals (establecido por requireAuth middleware)
    const usuarioId = res.locals.usuario?.id;
    if (!usuarioId) {
      return res.status(401).json({ error: 'No autenticado' });
    }

    const usuario = await UsuarioModel.findByPk(usuarioId);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Verificar contraseña actual
    const passwordValida = await bcrypt.compare(passwordActual, usuario.passwordHash);
    if (!passwordValida) {
      return res.status(401).json({ error: 'Contraseña actual incorrecta' });
    }

    // Actualizar contraseña
    usuario.passwordHash = await bcrypt.hash(passwordNueva, 12);
    await usuario.save();

    // Redirigir con mensaje de éxito
    res.redirect('/usuarios/perfil?success=password');
  } catch (error) {
    console.error('[UsuariosController] Error al cambiar contraseña:', error);
    res.status(500).json({ error: 'Error al cambiar contraseña' });
  }
}

export async function perfil(req, res) {
  try {
    // Obtener usuario actual desde res.locals (establecido por requireAuth middleware)
    const usuarioId = res.locals.usuario?.id;
    if (!usuarioId) {
      return res.redirect('/login');
    }

    const usuario = await UsuarioModel.findByPk(usuarioId, {
      attributes: ['id', 'nombre', 'email', 'rol', 'activo', 'ultimoAcceso'],
    });

    if (!usuario) {
      return res.redirect('/login');
    }

    const success = req.query.success === 'password';

    res.render('usuarios/perfil', {
      title: 'Mi Perfil',
      breadcrumb: [{ label: 'Mi Perfil', href: '/usuarios/perfil' }],
      usuario,
      success,
    });
  } catch (error) {
    console.error('[UsuariosController] Error al cargar perfil:', error);
    res.status(500).send('Error al cargar perfil');
  }
}
