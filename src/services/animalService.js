import cliente from '../api/cliente';

export const obtenerAnimales = async () => {
  const respuesta = await cliente.get('/animales');
  return respuesta.data.animales;
};

export const obtenerAnimal = async (id) => {
  const respuesta = await cliente.get(`/animales/${id}`);
  return respuesta.data.animal;
};

export const registrarAnimal = async (datos) => {
  const respuesta = await cliente.post('/animales', datos);
  return respuesta.data.animal;
};

export const actualizarAnimal = async (id, datos) => {
  const respuesta = await cliente.put(`/animales/${id}`, datos);
  return respuesta.data.animal;
};

export const cambiarEstadoCaso = async (id, estadoCaso) => {
  const respuesta = await cliente.put(`/animales/${id}/estado`, { estadoCaso });
  return respuesta.data.animal;
};

export const eliminarAnimal = async (id) => {
  await cliente.delete(`/animales/${id}`);
};

export const subirFotoAnimal = async (id, imagenBase64) => {
  const respuesta = await cliente.put(`/animales/${id}/foto`, { imagenBase64 });
  return respuesta.data.animal;
};
