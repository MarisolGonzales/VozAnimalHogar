import cliente from '../api/cliente';

export const obtenerSeguimientos = async (animalId) => {
  const respuesta = await cliente.get(`/animales/${animalId}/seguimientos`);
  return respuesta.data.seguimientos;
};

export const programarSeguimiento = async (animalId, datos) => {
  const respuesta = await cliente.post(`/animales/${animalId}/seguimientos`, datos);
  return respuesta.data.seguimiento;
};
