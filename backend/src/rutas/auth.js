import { Router } from 'express';
import { randomInt } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  actualizarPassword,
  buscarUsuarioPorCorreo,
  datosPublicos,
} from '../datos/usuarios.js';
import { JWT_SECRETO, JWT_DURACION } from '../config.js';
import { verificarToken } from '../middlewares/auth.js';
import { esPasswordSegura, MENSAJE_PASSWORD_INSEGURA } from '../validaciones.js';

const router = Router();

const MINUTOS_VALIDEZ_CODIGO = 10;

// Códigos de recuperación
const codigosRecuperacion = {};

// POST /api/auth/login
// Recibe { correo, password } y devuelve { token, usuario }
router.post('/login', async (req, res) => {
  const { correo, password } = req.body ?? {};

  if (!correo || !password) {
    return res.status(400).json({ mensaje: 'Ingresa tu correo y tu contraseña.' });
  }

  const usuario = buscarUsuarioPorCorreo(correo.trim().toLowerCase());

  // Mismo mensaje si no existe el correo o si la contraseña está mal,
  // así no se revela qué correos están registrados.
  const passwordCorrecta = usuario && (await bcrypt.compare(password, usuario.passwordHash));
  if (!passwordCorrecta) {
    return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos.' });
  }

  if (!usuario.activo) {
    return res.status(403).json({ mensaje: 'Tu cuenta está desactivada. Comunícate con el albergue.' });
  }

  const token = jwt.sign(
    { id: usuario.id, rol: usuario.rol },
    JWT_SECRETO,
    { expiresIn: JWT_DURACION }
  );

  res.json({ token, usuario: datosPublicos(usuario) });
});

// GET /api/auth/sesion
// La app la llama al abrirse para comprobar que la sesión guardada sigue siendo válida
router.get('/sesion', verificarToken, (req, res) => {
  res.json({ usuario: datosPublicos(req.usuario) });
});

// POST /api/auth/recuperar
// Genera un código y lo muestra en la consola (simula el envío por correo)
router.post('/recuperar', (req, res) => {
  const correo = req.body?.correo?.trim().toLowerCase();

  if (!correo) {
    return res.status(400).json({ mensaje: 'Ingresa tu correo.' });
  }

  const usuario = buscarUsuarioPorCorreo(correo);
  if (usuario?.activo) {
    const codigo = String(randomInt(100000, 1000000));
    codigosRecuperacion[correo] = {
      codigo,
      expira: Date.now() + MINUTOS_VALIDEZ_CODIGO * 60 * 1000,
    };
    console.log(`Código de recuperación para ${correo}: ${codigo}`);
  }

  // Misma respuesta exista o no el correo, para no revelar qué cuentas hay
  res.json({ mensaje: 'Si el correo está registrado, te enviamos un código.' });
});

// POST /api/auth/restablecer
router.post('/restablecer', async (req, res) => {
  const { codigo, passwordNueva } = req.body ?? {};
  const correo = req.body?.correo?.trim().toLowerCase();

  if (!correo || !codigo || !passwordNueva) {
    return res.status(400).json({ mensaje: 'Completa todos los campos.' });
  }

  const pendiente = codigosRecuperacion[correo];
  if (!pendiente || pendiente.codigo !== codigo || Date.now() > pendiente.expira) {
    return res.status(400).json({ mensaje: 'El código es incorrecto o ya venció.' });
  }
  if (!esPasswordSegura(passwordNueva)) {
    return res.status(400).json({ mensaje: MENSAJE_PASSWORD_INSEGURA });
  }

  const usuario = buscarUsuarioPorCorreo(correo);
  actualizarPassword(usuario.id, await bcrypt.hash(passwordNueva, 10));
  delete codigosRecuperacion[correo];

  res.json({ mensaje: 'Contraseña restablecida.' });
});

export default router;
