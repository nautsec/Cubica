import ejs from 'ejs';
import { ObtenerEmpresa } from '../../../application/admin/ObtenerEmpresa.js';
import { ActualizarEmpresa } from '../../../application/admin/ActualizarEmpresa.js';
import { ObtenerConfiguracion } from '../../../application/admin/ObtenerConfiguracion.js';
import { ActualizarConfiguracion } from '../../../application/admin/ActualizarConfiguracion.js';
import { ListarPlantillas } from '../../../application/admin/ListarPlantillas.js';
import { CrearPlantilla } from '../../../application/admin/CrearPlantilla.js';
import { ActualizarPlantilla } from '../../../application/admin/ActualizarPlantilla.js';
import { EstablecerPlantillaDefault } from '../../../application/admin/EstablecerPlantillaDefault.js';
import { CambiarRolUsuario } from '../../../application/auth/CambiarRolUsuario.js';
import { SequelizeEmpresaRepository } from '../../../infrastructure/repositories/SequelizeEmpresaRepository.js';
import { SequelizeConfiguracionRepository } from '../../../infrastructure/repositories/SequelizeConfiguracionRepository.js';
import { SequelizePlantillaRepository } from '../../../infrastructure/repositories/SequelizePlantillaRepository.js';
import { SequelizeUsuarioRepository } from '../../../infrastructure/repositories/SequelizeUsuarioRepository.js';
import UsuarioModel from '../../../infrastructure/database/models/UsuarioModel.js';

const empresaRepo = new SequelizeEmpresaRepository();
const configRepo = new SequelizeConfiguracionRepository();
const plantillaRepo = new SequelizePlantillaRepository();
const usuarioRepo = new SequelizeUsuarioRepository();

const obtenerEmpresa = new ObtenerEmpresa(empresaRepo);
const actualizarEmpresa = new ActualizarEmpresa(empresaRepo);
const obtenerConfiguracion = new ObtenerConfiguracion(configRepo);
const actualizarConfiguracion = new ActualizarConfiguracion(configRepo);
const listarPlantillas = new ListarPlantillas(plantillaRepo);
const crearPlantilla = new CrearPlantilla(plantillaRepo);
const actualizarPlantilla = new ActualizarPlantilla(plantillaRepo);
const establecerPlantillaDefault = new EstablecerPlantillaDefault(plantillaRepo);
const cambiarRolUC = new CambiarRolUsuario(usuarioRepo);

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Administración', href: '/admin/empresa' },
];

// ── Empresa ──────────────────────────────────────────────────────────────────

export const empresa = async (_req, res) => {
  const empresaData = await obtenerEmpresa.ejecutar();
  res.render('admin/empresa', {
    title: 'Datos de la Empresa',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Empresa', href: '/admin/empresa' }],
    empresa: empresaData,
    errores: [],
    exito: false,
  });
};

export const guardarEmpresa = async (req, res) => {
  const datos = {
    nombre: req.body.nombre,
    rut: req.body.rut,
    giro: req.body.giro,
    direccion: req.body.direccion,
    ciudad: req.body.ciudad,
    comuna: req.body.comuna,
    telefono: req.body.telefono,
    email: req.body.email,
    logoUrl: req.body.logoUrl ?? null,
    sitioWeb: req.body.sitioWeb ?? null,
    region: req.body.region ?? null,
    representanteLegal: req.body.representanteLegal ?? null,
  };

  const { empresa: actualizada, errores } = await actualizarEmpresa.ejecutar(datos);

  if (errores.length > 0) {
    return res.status(400).render('admin/empresa', {
      title: 'Datos de la Empresa',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Empresa', href: '/admin/empresa' }],
      empresa: datos,
      errores,
      exito: false,
    });
  }

  res.render('admin/empresa', {
    title: 'Datos de la Empresa',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Empresa', href: '/admin/empresa' }],
    empresa: actualizada,
    errores: [],
    exito: true,
  });
};

// ── Configuración ─────────────────────────────────────────────────────────────

export const configuracion = async (_req, res) => {
  const claves = await obtenerConfiguracion.ejecutar();
  res.render('admin/configuracion', {
    title: 'Configuración Global',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Configuración', href: '/admin/configuracion' }],
    claves,
    exito: false,
  });
};

export const guardarConfiguracion = async (req, res) => {
  const cambios = req.body ?? {};
  await actualizarConfiguracion.ejecutar(cambios);

  const claves = await obtenerConfiguracion.ejecutar();
  res.render('admin/configuracion', {
    title: 'Configuración Global',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Configuración', href: '/admin/configuracion' }],
    claves,
    exito: true,
  });
};

// ── Plantillas ────────────────────────────────────────────────────────────────

export const plantillas = async (_req, res) => {
  const lista = await listarPlantillas.ejecutar();
  res.render('admin/plantillas/lista', {
    title: 'Plantillas de Documentos',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Plantillas', href: '/admin/plantillas' }],
    plantillas: lista,
  });
};

export const nuevaPlantilla = (_req, res) => {
  res.render('admin/plantillas/crear', {
    title: 'Nueva Plantilla',
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Plantillas', href: '/admin/plantillas' },
      { label: 'Nueva', href: '/admin/plantillas/nueva' },
    ],
    errores: [],
  });
};

export const guardarPlantilla = async (req, res) => {
  const dto = {
    tipo: req.body.tipo,
    nombre: req.body.nombre,
    contenidoEjs: req.body.contenidoEjs,
    activa: req.body.activa === 'on' || req.body.activa === 'true' || req.body.activa === '1',
  };

  const { plantilla, errores } = await crearPlantilla.ejecutar(dto);

  if (errores.length > 0) {
    return res.status(400).render('admin/plantillas/crear', {
      title: 'Nueva Plantilla',
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Plantillas', href: '/admin/plantillas' },
        { label: 'Nueva', href: '/admin/plantillas/nueva' },
      ],
      errores,
      body: dto,
    });
  }

  res.redirect('/admin/plantillas');
};

export const editarPlantilla = async (req, res) => {
  const { id } = req.params;
  const plantilla = await plantillaRepo.buscarPorId(Number(id));

  if (!plantilla) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: [] });

  res.render('admin/plantillas/editar', {
    title: 'Editar Plantilla',
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Plantillas', href: '/admin/plantillas' },
      { label: 'Editar', href: `/admin/plantillas/${id}/editar` },
    ],
    plantilla,
    errores: [],
  });
};

export const actualizarPlantillaCtrl = async (req, res) => {
  const { id } = req.params;
  const dto = {
    tipo: req.body.tipo,
    nombre: req.body.nombre,
    contenidoEjs: req.body.contenidoEjs,
    activa: req.body.activa === 'on' || req.body.activa === 'true' || req.body.activa === '1',
  };

  const { plantilla, errores } = await actualizarPlantilla.ejecutar(Number(id), dto);

  if (errores.length > 0) {
    const existente = await plantillaRepo.buscarPorId(Number(id));
    return res.status(400).render('admin/plantillas/editar', {
      title: 'Editar Plantilla',
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Plantillas', href: '/admin/plantillas' },
        { label: 'Editar', href: `/admin/plantillas/${id}/editar` },
      ],
      plantilla: existente,
      errores,
    });
  }

  res.redirect('/admin/plantillas');
};

export const establecerDefault = async (req, res) => {
  const { id } = req.params;
  const { ok, error } = await establecerPlantillaDefault.ejecutar(Number(id));

  if (!ok) return res.status(400).json({ error });
  res.redirect('/admin/plantillas');
};

// ── Usuarios ──────────────────────────────────────────────────────────────────

export const usuarios = async (_req, res) => {
  const lista = await UsuarioModel.findAll({
    attributes: ['id', 'nombre', 'email', 'rol', 'activo', 'ultimoAcceso'],
    order: [['nombre', 'ASC']],
  });

  res.render('admin/usuarios/lista', {
    title: 'Gestión de Usuarios',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Usuarios', href: '/admin/usuarios' }],
    usuarios: lista,
    exito: false,
  });
};

export const editarUsuario = async (req, res) => {
  const { id } = req.params;
  const usuario = await UsuarioModel.findByPk(id, {
    attributes: ['id', 'nombre', 'email', 'rol', 'activo'],
  });

  if (!usuario) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: [] });

  res.render('admin/usuarios/editar', {
    title: 'Editar Usuario',
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Usuarios', href: '/admin/usuarios' },
      { label: 'Editar', href: `/admin/usuarios/${id}/editar` },
    ],
    usuarioEditar: usuario,
    errores: [],
    exito: false,
  });
};

export const actualizarUsuario = async (req, res) => {
  const { id } = req.params;
  const { nombre, email, rol, activo } = req.body;

  const rolesValidos = ['administracion', 'contador', 'comercial', 'bodega', 'operaciones'];
  const errores = [];

  if (!nombre?.trim()) errores.push('El nombre es obligatorio.');
  if (!email?.trim()) errores.push('El correo es obligatorio.');
  if (!rolesValidos.includes(rol)) errores.push('Rol no válido.');

  const usuario = await UsuarioModel.findByPk(id, {
    attributes: ['id', 'nombre', 'email', 'rol', 'activo'],
  });
  if (!usuario) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: [] });

  if (errores.length > 0) {
    return res.status(400).render('admin/usuarios/editar', {
      title: 'Editar Usuario',
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Usuarios', href: '/admin/usuarios' },
        { label: 'Editar', href: `/admin/usuarios/${id}/editar` },
      ],
      usuarioEditar: usuario,
      errores,
      exito: false,
    });
  }

  await UsuarioModel.update(
    {
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      rol,
      activo: activo === 'on' || activo === 'true' || activo === '1',
    },
    { where: { id } }
  );

  const lista = await UsuarioModel.findAll({
    attributes: ['id', 'nombre', 'email', 'rol', 'activo', 'ultimoAcceso'],
    order: [['nombre', 'ASC']],
  });

  res.render('admin/usuarios/lista', {
    title: 'Gestión de Usuarios',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Usuarios', href: '/admin/usuarios' }],
    usuarios: lista,
    exito: true,
  });
};

// ── Cambiar Rol de Usuario ─────────────────────────────────────────────────────

export const cambiarRolUsuario = async (req, res) => {
  const { id } = req.params;
  const { rol } = req.body;

  const { ok, errores } = await cambiarRolUC.ejecutar(Number(id), rol);

  if (!ok) {
    // Recargar lista con errores
    const lista = await UsuarioModel.findAll({
      attributes: ['id', 'nombre', 'email', 'rol', 'activo', 'ultimoAcceso'],
      order: [['nombre', 'ASC']],
    });
    return res.status(400).render('admin/usuarios/lista', {
      title: 'Gestión de Usuarios',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Usuarios', href: '/admin/usuarios' }],
      usuarios: lista,
      exito: false,
      errores,
    });
  }

  res.redirect('/admin/usuarios');
};

// ── Vista previa de plantilla ──────────────────────────────────────────────────

/** Construye los datos de muestra usando la empresa real + items ficticios */
async function datosPreview() {
  const empresaData = await obtenerEmpresa.ejecutar();
  const subtotal = (10 * 80000) + 500000 + (3 * 60000);
  const iva = Math.round(subtotal * 0.19);
  return {
    empresa: {
      nombre: empresaData?.nombre || 'Empresa Demo SpA',
      rut: empresaData?.rut || '76.543.210-K',
      giro: empresaData?.giro || 'Servicios de Tecnología e Informática',
      direccion: empresaData?.direccion || 'Av. Providencia 1234',
      ciudad: empresaData?.ciudad || 'Santiago',
      comuna: empresaData?.comuna || 'Providencia',
      region: empresaData?.region || null,
      telefono: empresaData?.telefono || '+56 2 2345 6789',
      email: empresaData?.email || 'contacto@empresa.cl',
      logoUrl: empresaData?.logoUrl || null,
      sitioWeb: empresaData?.sitioWeb || null,
      representanteLegal: empresaData?.representanteLegal || null,
    },
    factura: {
      numero: 'F-000042',
      clienteNombre: 'Cliente Ejemplo Ltda.',
      clienteRut: '12.345.678-9',
      estado: 'pendiente',
      fechaEmision: new Date().toLocaleDateString('es-CL'),
      fechaVencimiento: new Date(Date.now() + 30 * 86400000).toLocaleDateString('es-CL'),
      notas: 'Pago a 30 días según acuerdo comercial.',
    },
    items: [
      { descripcion: 'Servicio de consultoría técnica', cantidad: 10, precioUnitario: 80000 },
      { descripcion: 'Desarrollo de software a medida', cantidad: 1, precioUnitario: 500000 },
      { descripcion: 'Soporte mensual', cantidad: 3, precioUnitario: 60000 },
    ],
    subtotal,
    iva,
    total: subtotal + iva,
  };
}

export const previsualizarPlantilla = async (req, res) => {
  const { id } = req.params;
  const plantilla = await plantillaRepo.buscarPorId(Number(id));

  if (!plantilla) {
    return res.status(404).send('<p style="font-family:sans-serif;color:red">Plantilla no encontrada.</p>');
  }

  try {
    const datos = await datosPreview();
    const html = ejs.render(plantilla.contenidoEjs, datos, { escape: (s) => String(s ?? '') });
    res.send(html);
  } catch (err) {
    res.status(400).send(
      `<pre style="font-family:monospace;color:red;padding:1rem">Error al renderizar la plantilla:\n${err.message}</pre>`
    );
  }
};

export const previsualizarPlantillaLive = async (req, res) => {
  const { contenidoEjs } = req.body;
  if (!contenidoEjs || typeof contenidoEjs !== 'string') {
    return res.status(400).send('<pre style="color:red;padding:1rem">Contenido vacío.</pre>');
  }
  try {
    const datos = await datosPreview();
    const html = ejs.render(contenidoEjs, datos, { escape: (s) => String(s ?? '') });
    res.send(html);
  } catch (err) {
    res.status(400).send(
      `<pre style="font-family:monospace;color:red;padding:1rem">Error al renderizar la plantilla:\n${err.message}</pre>`
    );
  }
};
