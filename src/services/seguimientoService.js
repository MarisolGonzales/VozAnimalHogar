import cliente from '../api/cliente';

export const obtenerSeguimientos = async (animalId) => {
  const respuesta = await cliente.get(`/animales/${animalId}/seguimientos`);
  return respuesta.data.seguimientos;
};

export const programarSeguimiento = async (animalId, datos) => {
  const respuesta = await cliente.post(`/animales/${animalId}/seguimientos`, datos);
  return respuesta.data.seguimiento;
};

export const reprogramarSeguimiento = async (animalId, seguimientoId, datos) => {
  const respuesta = await cliente.put(`/animales/${animalId}/seguimientos/${seguimientoId}`, datos);
  return respuesta.data.seguimiento;
};

export const marcarSeguimiento = async (animalId, seguimientoId, realizado) => {
  const respuesta = await cliente.put(
    `/animales/${animalId}/seguimientos/${seguimientoId}/estado`,
    { realizado }
  );
  return respuesta.data.seguimiento;
};

export const eliminarSeguimiento = async (animalId, seguimientoId) => {
  await cliente.delete(`/animales/${animalId}/seguimientos/${seguimientoId}`);
};
