import jwt from 'jsonwebtoken';
import { JWT_SECRETO } from '../config.js';
import { buscarUsuario, ROLES } from '../datos/usuarios.js';

// Valida la sesión en cada petición: revisa el token y que la cuenta siga existiendo y activa
export const verificarToken = (req, res, next) => {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Debes iniciar sesión.' });
  }

  let datosDelToken;
  try {
    datosDelToken = jwt.verify(token, JWT_SECRETO);
  } catch {
    return res.status(401).json({ mensaje: 'Tu sesión expiró. Vuelve a iniciar sesión.' });
  }

  const usuario = buscarUsuario(datosDelToken.id);
  if (!usuario) {
    return res.status(401).json({ mensaje: 'Tu sesión ya no es válida. Vuelve a iniciar sesión.' });
  }
  if (!usuario.activo) {
    return res.status(401).json({ mensaje: 'Tu cuenta está desactivada. Comunícate con el albergue.' });
  }

  req.usuario = usuario;
  next();
};

export const soloAdministrador = (req, res, next) => {
  if (req.usuario.rol !== ROLES.ADMINISTRADOR) {
    return res.status(403).json({ mensaje: 'No tienes permiso para realizar esta acción.' });
  }
  next();
};
