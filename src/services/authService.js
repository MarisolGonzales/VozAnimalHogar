import cliente from '../api/cliente';

// POST /api/auth/login → devuelve { token, usuario }
export const login = async (correo, password) => {
  const respuesta = await cliente.post('/auth/login', { correo, password });
  return respuesta.data;
};

// Pregunta al servidor si la sesión guardada sigue siendo válida
export const validarSesion = async () => {
  const respuesta = await cliente.get('/auth/sesion');
  return respuesta.data.usuario;
};

export const solicitarCodigo = async (correo) => {
  await cliente.post('/auth/recuperar', { correo });
};

export const restablecerPassword = async (correo, codigo, passwordNueva) => {
  await cliente.post('/auth/restablecer', { correo, codigo, passwordNueva });
};
