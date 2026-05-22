import ejs from 'ejs';
import multer from 'multer';
import carbone from 'carbone';
import { promisify } from 'util';
import { existsSync, mkdirSync, unlinkSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join, extname } from 'path';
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
import RolModel from '../../../infrastructure/database/models/RolModel.js';
import PermisoModel from '../../../infrastructure/database/models/PermisoModel.js';

// ── Directorio de almacenamiento de archivos ODT ──────────────────────────────
const __dirname = dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = join(__dirname, '../../../../uploads/plantillas');
if (!existsSync(UPLOADS_DIR)) mkdirSync(UPLOADS_DIR, { recursive: true });

// Multer — almacenamiento en disco, solo archivos ODT
const uploadOdt = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ts = Date.now();
      // Nombre seguro: solo alfanuméricos, guiones y puntos
      const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
      cb(null, `plantilla-${ts}-${safe}`);
    },
  }),
  fileFilter: (_req, file, cb) => {
    const ext = extname(file.originalname).toLowerCase();
    if (ext !== '.odt') {
      return cb(new Error('Solo se permiten archivos con extensión .odt'));
    }
    cb(null, true);
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB máximo
});
export { uploadOdt };

const carboneRender = promisify(carbone.render.bind(carbone));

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

  // Extraer configuración del plugin para facilitar la edición en la vista
  const pluginActive = claves.find(c => c.clave === 'billing_plugin_active')?.valor || '';
  const pluginConfigRaw = claves.find(c => c.clave === 'billing_plugin_config')?.valor || '{}';
  let pluginOptions = {};
  try {
    pluginOptions = JSON.parse(pluginConfigRaw);
  } catch (e) {
    console.error('Error parsing billing_plugin_config:', e);
  }

  res.render('admin/configuracion', {
    title: 'Configuración Global',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Configuración', href: '/admin/configuracion' }],
    claves,
    pluginActive,
    pluginOptions,
    exito: false,
  });
};

export const guardarConfiguracion = async (req, res) => {
  const cambios = { ...req.body } ?? {};

  // Si vienen campos específicos de plugin_config, agruparlos en un JSON
  if (cambios.billing_plugin_active !== undefined) {
    const config = {
      clientId: cambios.plugin_clientId || '',
      clientSecret: cambios.plugin_clientSecret || '',
      username: cambios.plugin_username || '',
      password: cambios.plugin_password || '',
      accountId: cambios.plugin_accountId || '',
      baseUrl: cambios.plugin_baseUrl || 'https://api-billing.koywe.com/V1',
      sandbox: cambios.plugin_sandbox === 'true',
    };
    cambios.billing_plugin_config = JSON.stringify(config);
    
    // Eliminar campos temporales del body para que no se guarden como claves individuales
    delete cambios.plugin_clientId;
    delete cambios.plugin_clientSecret;
    delete cambios.plugin_username;
    delete cambios.plugin_password;
    delete cambios.plugin_accountId;
    delete cambios.plugin_baseUrl;
    delete cambios.plugin_sandbox;
  }

  await actualizarConfiguracion.ejecutar(cambios);

  const claves = await obtenerConfiguracion.ejecutar();
  
  // Repetir extracción para la renderización post-guardado
  const pluginActive = claves.find(c => c.clave === 'billing_plugin_active')?.valor || '';
  const pluginConfigRaw = claves.find(c => c.clave === 'billing_plugin_config')?.valor || '{}';
  let pluginOptions = {};
  try {
    pluginOptions = JSON.parse(pluginConfigRaw);
  } catch (e) {
    console.error('Error parsing billing_plugin_config:', e);
  }

  res.render('admin/configuracion', {
    title: 'Configuración Global',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Configuración', href: '/admin/configuracion' }],
    claves,
    pluginActive,
    pluginOptions,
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
    activa: req.body.activa === 'on' || req.body.activa === 'true' || req.body.activa === '1',
    rutaOdt: req.file ? req.file.path : null,
    contenidoEjs: null,
  };

  const { plantilla, errores } = await crearPlantilla.ejecutar(dto);

  if (errores.length > 0) {
    // Si el archivo fue subido pero hay errores de validación, eliminarlo
    if (req.file) {
      try { unlinkSync(req.file.path); } catch { /* ignorar */ }
    }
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
  const existente = await plantillaRepo.buscarPorId(Number(id));

  const dto = {
    tipo: req.body.tipo,
    nombre: req.body.nombre,
    activa: req.body.activa === 'on' || req.body.activa === 'true' || req.body.activa === '1',
    // Si se sube nuevo archivo ODT, reemplazar; si no, mantener el existente
    rutaOdt: req.file ? req.file.path : (existente?.rutaOdt ?? null),
    contenidoEjs: null,
  };

  const { plantilla, errores } = await actualizarPlantilla.ejecutar(Number(id), dto);

  if (errores.length > 0) {
    if (req.file) {
      try { unlinkSync(req.file.path); } catch { /* ignorar */ }
    }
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

  // Si se subió un archivo nuevo y había uno anterior, eliminar el anterior
  if (req.file && existente?.rutaOdt && existente.rutaOdt !== req.file.path) {
    try { unlinkSync(existente.rutaOdt); } catch { /* ignorar */ }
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
    attributes: ['id', 'nombre', 'email', 'rol', 'activo', 'esSuperAdmin'],
    include: [{ model: RolModel, as: 'rolesRbac' }]
  });

  if (!usuario) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: [] });

  const todosLosRoles = await RolModel.findAll({ order: [['nombre', 'ASC']] });

  res.render('admin/usuarios/editar', {
    title: 'Editar Usuario',
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Usuarios', href: '/admin/usuarios' },
      { label: 'Editar', href: `/admin/usuarios/${id}/editar` },
    ],
    usuarioEditar: usuario,
    todosLosRoles,
    errores: [],
    exito: false,
  });
};

export const actualizarUsuario = async (req, res) => {
  const { id } = req.params;
  const { nombre, email, roles, activo, esSuperAdmin } = req.body;
  const roleIds = Array.isArray(roles) ? roles : (roles ? [roles] : []);

  const errores = [];
  if (!nombre?.trim()) errores.push('El nombre es obligatorio.');
  if (!email?.trim()) errores.push('El correo es obligatorio.');

  const usuario = await UsuarioModel.findByPk(id, {
    attributes: ['id', 'nombre', 'email', 'rol', 'activo', 'esSuperAdmin'],
    include: [{ model: RolModel, as: 'rolesRbac' }]
  });
  if (!usuario) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: [] });

  if (errores.length > 0) {
    const todosLosRoles = await RolModel.findAll({ order: [['nombre', 'ASC']] });
    return res.status(400).render('admin/usuarios/editar', {
      title: 'Editar Usuario',
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Usuarios', href: '/admin/usuarios' },
        { label: 'Editar', href: `/admin/usuarios/${id}/editar` },
      ],
      usuarioEditar: usuario,
      todosLosRoles,
      errores,
      exito: false,
    });
  }

  await usuario.update({
    nombre: nombre.trim(),
    email: email.trim().toLowerCase(),
    activo: activo === 'on' || activo === 'true' || activo === '1',
    esSuperAdmin: esSuperAdmin === 'on'
  });

  await usuario.setRolesRbac(roleIds);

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

  const datos = await datosPreview();

  if (plantilla.formato === 'odt') {
    // Renderizar ODT → PDF con Carbone
    if (!existsSync(plantilla.rutaOdt)) {
      return res.status(404).send('<p style="font-family:sans-serif;color:red">Archivo ODT no encontrado en disco.</p>');
    }
    try {
      const pdfBuffer = await carboneRender(plantilla.rutaOdt, datos, { convertTo: 'pdf', lang: 'es' });
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="preview.pdf"');
      res.send(pdfBuffer);
    } catch (err) {
      res.status(500).send(
        `<pre style="font-family:monospace;color:red;padding:1rem">Error al generar PDF:\n${err.message}\n\nVerifica que LibreOffice esté instalado: sudo apt install libreoffice</pre>`
      );
    }
  } else {
    // Renderizar EJS → HTML (modo legado)
    try {
      const html = ejs.render(plantilla.contenidoEjs ?? '', datos, { escape: (s) => String(s ?? '') });
      res.send(html);
    } catch (err) {
      res.status(400).send(
        `<pre style="font-family:monospace;color:red;padding:1rem">Error al renderizar la plantilla:\n${err.message}</pre>`
      );
    }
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

// ── Gestión de Roles (RBAC) ───────────────────────────────────────────────────

/** Agrupa permisos por módulo para la matriz de la vista */
async function obtenerPermisosAgrupados() {
  const permisos = await PermisoModel.findAll({ order: [['modulo', 'ASC'], ['codigo', 'ASC']] });
  const agrupados = {};
  permisos.forEach(p => {
    if (!agrupados[p.modulo]) agrupados[p.modulo] = [];
    agrupados[p.modulo].push(p.get({ plain: true }));
  });
  return agrupados;
}

export const listaRoles = async (_req, res) => {
  const roles = await RolModel.findAll({
    include: [{
      model: UsuarioModel,
      as: 'usuarios',
      attributes: ['id']
    }],
    order: [['nombre', 'ASC']]
  });
  
  const rolesData = roles.map(r => ({
    ...r.get({ plain: true }),
    userCount: r.usuarios?.length || 0
  }));

  res.render('admin/roles/lista', {
    title: 'Gestión de Roles (RBAC)',
    breadcrumb: [{ label: 'Dashboard', href: '/dashboard' }, { label: 'Administración', href: '/admin/configuracion' }, { label: 'Roles', href: '/admin/roles' }],
    roles: rolesData,
    exito: false
  });
};

export const formularioCrearRol = async (_req, res) => {
  const permisosAgrupados = await obtenerPermisosAgrupados();
  res.render('admin/roles/crear', {
    title: 'Nuevo Rol',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Roles', href: '/admin/roles' }, { label: 'Nuevo', href: '/admin/roles/nuevo' }],
    permisosAgrupados,
    errores: []
  });
};

export const crearRol = async (req, res) => {
  const { nombre, descripcion, permisos } = req.body;
  const permissionIds = Array.isArray(permisos) ? permisos : (permisos ? [permisos] : []);
  
  const errores = [];
  if (!nombre?.trim()) errores.push('El nombre del rol es obligatorio.');

  if (errores.length > 0) {
    const permisosAgrupados = await obtenerPermisosAgrupados();
    return res.status(400).render('admin/roles/crear', {
      title: 'Nuevo Rol',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Roles', href: '/admin/roles' }, { label: 'Nuevo', href: '/admin/roles/nuevo' }],
      permisosAgrupados,
      errores,
      body: { nombre, descripcion, permisos: permissionIds }
    });
  }

  try {
    const rol = await RolModel.create({ nombre: nombre.trim(), descripcion: descripcion?.trim() });
    if (permissionIds.length > 0) {
      await rol.setPermisos(permissionIds);
    }
    res.redirect('/admin/roles');
  } catch (error) {
    console.error('Error al crear rol:', error);
    const permisosAgrupados = await obtenerPermisosAgrupados();
    res.status(500).render('admin/roles/crear', {
      title: 'Nuevo Rol',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Roles', href: '/admin/roles' }, { label: 'Nuevo', href: '/admin/roles/nuevo' }],
      permisosAgrupados,
      errores: ['Error interno al crear el rol. El nombre podría estar duplicado.'],
      body: { nombre, descripcion, permisos: permissionIds }
    });
  }
};

export const formularioEditarRol = async (req, res) => {
  const { id } = req.params;
  const rol = await RolModel.findByPk(id, {
    include: [{ model: PermisoModel, as: 'permisos' }]
  });
  if (!rol) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: [] });

  const permisosAgrupados = await obtenerPermisosAgrupados();
  const misPermisosIds = rol.permisos.map(p => p.id);

  res.render('admin/roles/editar', {
    title: 'Editar Rol',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Roles', href: '/admin/roles' }, { label: 'Editar', href: '#' }],
    rol,
    permisosAgrupados,
    misPermisosIds,
    errores: []
  });
};

export const clonarRol = async (req, res) => {
  const { id } = req.params;
  const rolBase = await RolModel.findByPk(id, {
    include: [{ model: PermisoModel, as: 'permisos' }]
  });
  
  if (!rolBase) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: [] });

  const permisosAgrupados = await obtenerPermisosAgrupados();
  const misPermisosIds = rolBase.permisos.map(p => p.id);

  res.render('admin/roles/crear', {
    title: `Clonar Rol: ${rolBase.nombre}`,
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Roles', href: '/admin/roles' }, { label: 'Clonar', href: '#' }],
    permisosAgrupados,
    errores: [],
    body: {
      nombre: `${rolBase.nombre} (Copia)`,
      descripcion: rolBase.descripcion,
      permisos: misPermisosIds
    }
  });
};

export const editarRol = async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, permisos } = req.body;
  const permissionIds = Array.isArray(permisos) ? permisos : (permisos ? [permisos] : []);

  const rol = await RolModel.findByPk(id, {
    include: [{ model: PermisoModel, as: 'permisos' }]
  });
  if (!rol) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: [] });

  const errores = [];
  if (!nombre?.trim()) errores.push('El nombre del rol es obligatorio.');

  if (errores.length > 0) {
    const permisosAgrupados = await obtenerPermisosAgrupados();
    return res.status(400).render('admin/roles/editar', {
      title: 'Editar Rol',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Roles', href: '/admin/roles' }, { label: 'Editar', href: '#' }],
      rol,
      permisosAgrupados,
      misPermisosIds: permissionIds.map(Number),
      errores
    });
  }

  try {
    await rol.update({ nombre: nombre.trim(), descripcion: descripcion?.trim() });
    await rol.setPermisos(permissionIds);
    res.redirect('/admin/roles');
  } catch (error) {
    console.error('Error al editar rol:', error);
    const permisosAgrupados = await obtenerPermisosAgrupados();
    res.status(500).render('admin/roles/editar', {
      title: 'Editar Rol',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Roles', href: '/admin/roles' }, { label: 'Editar', href: '#' }],
      rol,
      permisosAgrupados,
      misPermisosIds: permissionIds.map(Number),
      errores: ['Error interno al actualizar el rol.']
    });
  }
};

export const eliminarRol = async (req, res) => {
  const { id } = req.params;
  const rol = await RolModel.findByPk(id);
  if (rol && !rol.esSistema) {
    await rol.destroy();
  }
  res.redirect('/admin/roles');
};
