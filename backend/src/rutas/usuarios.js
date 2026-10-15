import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { usuarios, datosPublicos, ROLES } from '../datos/usuarios.js';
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

// Busca al usuario que hizo la petición (según su token)
const buscarUsuario = (req, res) => {
  const usuario = usuarios.find((u) => u.id === req.usuario.id);
  if (!usuario) {
    res.status(404).json({ mensaje: 'Usuario no encontrado.' });
  }
  return usuario;
};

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
  if (usuarios.some((u) => u.correo === correoNormalizado)) {
    return res.status(409).json({ mensaje: 'Ya existe un usuario con ese correo.' });
  }
  if (usuarios.some((u) => u.dni === dni)) {
    return res.status(409).json({ mensaje: 'Ya existe un usuario con ese DNI.' });
  }

  const nuevoUsuario = {
    id: Math.max(...usuarios.map((u) => u.id)) + 1,
    nombre: nombre.trim(),
    correo: correoNormalizado,
    passwordHash: await bcrypt.hash(password, 10),
    rol,
    dni,
    telefono,
    direccion,
    fotoUrl: null,
  };
  usuarios.push(nuevoUsuario);

  res.status(201).json({ usuario: datosPublicos(nuevoUsuario) });
});

// PUT /api/usuarios/password (el usuario cambia su propia contraseña)
router.put('/password', verificarToken, async (req, res) => {
  const { passwordActual, passwordNueva } = req.body ?? {};

  if (!passwordActual || !passwordNueva) {
    return res.status(400).json({ mensaje: 'Completa todos los campos.' });
  }

  const usuario = buscarUsuario(req, res);
  if (!usuario) return;

  if (!(await bcrypt.compare(passwordActual, usuario.passwordHash))) {
    return res.status(400).json({ mensaje: 'La contraseña actual es incorrecta.' });
  }
  if (!esPasswordSegura(passwordNueva)) {
    return res.status(400).json({ mensaje: MENSAJE_PASSWORD_INSEGURA });
  }
  if (passwordNueva === passwordActual) {
    return res.status(400).json({ mensaje: 'La nueva contraseña debe ser distinta a la actual.' });
  }

  usuario.passwordHash = await bcrypt.hash(passwordNueva, 10);
  res.json({ mensaje: 'Contraseña actualizada.' });
});

// GET /api/usuarios?rol=adoptante (solo administradores)
router.get('/', verificarToken, soloAdministrador, (req, res) => {
  const { rol } = req.query;
  const lista = rol ? usuarios.filter((u) => u.rol === rol) : usuarios;

  res.json({ usuarios: lista.map(datosPublicos) });
});

// PUT /api/usuarios/perfil
router.put('/perfil', verificarToken, (req, res) => {
  const usuario = buscarUsuario(req, res);
  if (!usuario) return;

  const nombre = req.body?.nombre?.trim();
  const telefono = req.body?.telefono?.trim() ?? '';
  const direccion = req.body?.direccion?.trim() ?? '';

  if (!nombre || !telefono || !direccion) {
    return res.status(400).json({ mensaje: 'Completa tu nombre, celular y dirección.' });
  }
  if (!esCelularValido(telefono)) {
    return res.status(400).json({ mensaje: 'El celular debe tener 9 dígitos y empezar con 9.' });
  }

  usuario.nombre = nombre;
  usuario.telefono = telefono;
  usuario.direccion = direccion;

  res.json({ usuario: datosPublicos(usuario) });
});

// PUT /api/usuarios/perfil/foto
// Recibe la imagen como texto base64 y la guarda como archivo .jpg
router.put('/perfil/foto', verificarToken, (req, res) => {
  const usuario = buscarUsuario(req, res);
  if (!usuario) return;

  const { imagenBase64 } = req.body ?? {};
  if (!imagenBase64) {
    return res.status(400).json({ mensaje: 'No se recibió ninguna imagen.' });
  }

  // Se borra la foto anterior para no acumular archivos
  borrarFoto(usuario.fotoUrl);
  usuario.fotoUrl = guardarFoto(imagenBase64, `usuario-${usuario.id}`);

  res.json({ usuario: datosPublicos(usuario) });
});

export default router;
