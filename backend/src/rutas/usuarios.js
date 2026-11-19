import { Router } from 'express';
import bcrypt from 'bcryptjs';
import {
  ROLES,
  actualizarEstadoUsuario,
  actualizarFotoUsuario,
  actualizarPassword,
  actualizarPerfil,
  actualizarRolUsuario,
  buscarUsuario,
  contarUsuariosPorRol,
  crearUsuario,
  datosPublicos,
  existeCorreo,
  existeDni,
  listarUsuarios,
} from '../datos/usuarios.js';
import { contarAnimalesDeAdoptante } from '../datos/animales.js';
import { verificarToken, soloAdministrador } from '../middlewares/auth.js';
import {
  esCelularValido,
  esCorreoValido,
  esDniValido,
  esPasswordSegura,
  MENSAJE_PASSWORD_INSEGURA,
} from '../validaciones.js';
import { borrarFoto, guardarFoto } from '../fotos.js';

const router = Router();

// POST /api/usuarios (solo administradores)
router.post('/', verificarToken, soloAdministrador, async (req, res) => {
  const { nombre, correo, password, rol } = req.body ?? {};
  const dni = req.body?.dni?.trim();
  const telefono = req.body?.telefono?.trim();
  const direccion = req.body?.direccion?.trim();

  if (!nombre?.trim() || !correo?.trim() || !password || !rol || !dni || !telefono || !direccion) {
    return res.status(400).json({ mensaje: 'Completa todos los campos.' });
  }

  const correoNormalizado = correo.trim().toLowerCase();

  if (!esDniValido(dni)) {
    return res.status(400).json({ mensaje: 'El DNI debe tener 8 dígitos.' });
  }
  if (!esCorreoValido(correoNormalizado)) {
    return res.status(400).json({ mensaje: 'El correo no tiene un formato válido.' });
  }
  if (!esCelularValido(telefono)) {
    return res.status(400).json({ mensaje: 'El celular debe tener 9 dígitos y empezar con 9.' });
  }
  if (!esPasswordSegura(password)) {
    return res.status(400).json({ mensaje: MENSAJE_PASSWORD_INSEGURA });
  }
  if (!Object.values(ROLES).includes(rol)) {
    return res.status(400).json({ mensaje: 'El rol no es válido.' });
  }
  if (existeCorreo(correoNormalizado)) {
    return res.status(409).json({ mensaje: 'Ya existe un usuario con ese correo.' });
  }
  if (existeDni(dni)) {
    return res.status(409).json({ mensaje: 'Ya existe un usuario con ese DNI.' });
  }

  const nuevoUsuario = crearUsuario({
    nombre: nombre.trim(),
    correo: correoNormalizado,
    passwordHash: await bcrypt.hash(password, 10),
    rol,
    dni,
    telefono,
    direccion,
  });

  res.status(201).json({ usuario: datosPublicos(nuevoUsuario) });
});

// PUT /api/usuarios/password (el usuario cambia su propia contraseña)
router.put('/password', verificarToken, async (req, res) => {
  const { passwordActual, passwordNueva } = req.body ?? {};

  if (!passwordActual || !passwordNueva) {
    return res.status(400).json({ mensaje: 'Completa todos los campos.' });
  }

  if (!(await bcrypt.compare(passwordActual, req.usuario.passwordHash))) {
    return res.status(400).json({ mensaje: 'La contraseña actual es incorrecta.' });
  }
  if (!esPasswordSegura(passwordNueva)) {
    return res.status(400).json({ mensaje: MENSAJE_PASSWORD_INSEGURA });
  }
  if (passwordNueva === passwordActual) {
    return res.status(400).json({ mensaje: 'La nueva contraseña debe ser distinta a la actual.' });
  }

  actualizarPassword(req.usuario.id, await bcrypt.hash(passwordNueva, 10));
  res.json({ mensaje: 'Contraseña actualizada.' });
});

// GET /api/usuarios?rol=adoptante&activo=true (solo administradores)
router.get('/', verificarToken, soloAdministrador, (req, res) => {
  const { rol, activo } = req.query;
  const lista = listarUsuarios({
    rol,
    activo: activo === undefined ? undefined : activo === 'true',
  });

  res.json({ usuarios: lista.map(datosPublicos) });
});

// PUT /api/usuarios/perfil
router.put('/perfil', verificarToken, (req, res) => {
  const nombre = req.body?.nombre?.trim();
  const telefono = req.body?.telefono?.trim() ?? '';
  const direccion = req.body?.direccion?.trim() ?? '';

  if (!nombre || !telefono || !direccion) {
    return res.status(400).json({ mensaje: 'Completa tu nombre, celular y dirección.' });
  }
  if (!esCelularValido(telefono)) {
    return res.status(400).json({ mensaje: 'El celular debe tener 9 dígitos y empezar con 9.' });
  }

  const usuario = actualizarPerfil(req.usuario.id, { nombre, telefono, direccion });
  res.json({ usuario: datosPublicos(usuario) });
});

// PUT /api/usuarios/perfil/foto
// Recibe la imagen como texto base64 y la guarda como archivo .jpg
router.put('/perfil/foto', verificarToken, (req, res) => {
  const { imagenBase64 } = req.body ?? {};
  if (!imagenBase64) {
    return res.status(400).json({ mensaje: 'No se recibió ninguna imagen.' });
  }

  // Se borra la foto anterior para no acumular archivos
  borrarFoto(req.usuario.fotoUrl);
  const usuario = actualizarFotoUsuario(
    req.usuario.id,
    guardarFoto(imagenBase64, `usuario-${req.usuario.id}`)
  );

  res.json({ usuario: datosPublicos(usuario) });
});

// PUT /api/usuarios/:id/estado (desactivar o restaurar un usuario)
router.put('/:id/estado', verificarToken, soloAdministrador, (req, res) => {
  const usuario = buscarUsuario(Number(req.params.id));
  const { activo } = req.body ?? {};

  if (!usuario) {
    return res.status(404).json({ mensaje: 'No se encontró el usuario.' });
  }
  if (typeof activo !== 'boolean') {
    return res.status(400).json({ mensaje: 'Indica si el usuario queda activo o desactivado.' });
  }
  if (usuario.id === req.usuario.id) {
    return res.status(400).json({ mensaje: 'No puedes desactivar tu propia cuenta.' });
  }
  // Siempre debe quedar al menos un administrador con acceso
  if (!activo && usuario.rol === ROLES.ADMINISTRADOR && contarUsuariosPorRol(ROLES.ADMINISTRADOR) <= 1) {
    return res.status(400).json({ mensaje: 'Debe quedar al menos un administrador activo.' });
  }

  res.json({ usuario: datosPublicos(actualizarEstadoUsuario(usuario.id, activo)) });
});

// PUT /api/usuarios/:id/rol
router.put('/:id/rol', verificarToken, soloAdministrador, (req, res) => {
  const usuario = buscarUsuario(Number(req.params.id));
  const { rol } = req.body ?? {};

  if (!usuario) {
    return res.status(404).json({ mensaje: 'No se encontró el usuario.' });
  }
  if (!Object.values(ROLES).includes(rol)) {
    return res.status(400).json({ mensaje: 'El rol no es válido.' });
  }
  if (usuario.id === req.usuario.id) {
    return res.status(400).json({ mensaje: 'No puedes cambiar tu propio rol.' });
  }
  if (rol !== ROLES.ADOPTANTE && contarAnimalesDeAdoptante(usuario.id) > 0) {
    return res.status(400).json({
      mensaje: 'Este usuario tiene animales a su cargo, así que debe seguir siendo adoptante.',
    });
  }
  if (usuario.rol === ROLES.ADMINISTRADOR && contarUsuariosPorRol(ROLES.ADMINISTRADOR) <= 1) {
    return res.status(400).json({ mensaje: 'Debe quedar al menos un administrador activo.' });
  }

  res.json({ usuario: datosPublicos(actualizarRolUsuario(usuario.id, rol)) });
});

export default router;
