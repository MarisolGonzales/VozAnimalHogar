import jwt from 'jsonwebtoken';
import { JWT_SECRETO } from '../config.js';
import { ROLES } from '../datos/usuarios.js';

export const verificarToken = (req, res, next) => {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Debes iniciar sesión.' });
  }

  try {
    req.usuario = jwt.verify(token, JWT_SECRETO);
    next();
  } catch {
    res.status(401).json({ mensaje: 'Tu sesión expiró. Vuelve a iniciar sesión.' });
  }
};

export const soloAdministrador = (req, res, next) => {
  if (req.usuario.rol !== ROLES.ADMINISTRADOR) {
    return res.status(403).json({ mensaje: 'No tienes permiso para realizar esta acción.' });
  }
  next();
};
