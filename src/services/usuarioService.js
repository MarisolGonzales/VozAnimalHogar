import cliente from '../api/cliente';

export const obtenerAdoptantes = async () => {
  const respuesta = await cliente.get('/usuarios', { params: { rol: 'adoptante' } });
  return respuesta.data.usuarios;
};

export const registrarUsuario = async (datos) => {
  const respuesta = await cliente.post('/usuarios', datos);
  return respuesta.data.usuario;
};

export const cambiarPassword = async (passwordActual, passwordNueva) => {
  await cliente.put('/usuarios/password', { passwordActual, passwordNueva });
};

export const actualizarPerfil = async (datos) => {
  const respuesta = await cliente.put('/usuarios/perfil', datos);
  return respuesta.data.usuario;
};

export const subirFotoPerfil = async (imagenBase64) => {
  const respuesta = await cliente.put('/usuarios/perfil/foto', { imagenBase64 });
  return respuesta.data.usuario;
};
