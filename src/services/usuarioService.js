import cliente from '../api/cliente';

export const obtenerUsuarios = async () => {
  const respuesta = await cliente.get('/usuarios');
  return respuesta.data.usuarios;
};

// Solo los adoptantes con acceso, para asignarles un animal
export const obtenerAdoptantes = async () => {
  const respuesta = await cliente.get('/usuarios', { params: { rol: 'adoptante', activo: true } });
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

// Desactivar quita el acceso; restaurar lo devuelve
export const cambiarEstadoUsuario = async (id, activo) => {
  const respuesta = await cliente.put(`/usuarios/${id}/estado`, { activo });
  return respuesta.data.usuario;
};

export const cambiarRolUsuario = async (id, rol) => {
  const respuesta = await cliente.put(`/usuarios/${id}/rol`, { rol });
  return respuesta.data.usuario;
};
