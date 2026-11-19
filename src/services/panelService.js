import cliente from '../api/cliente';

// Totales que se muestran en el panel de reportes
export const obtenerIndicadores = async () => {
  const respuesta = await cliente.get('/panel/indicadores');
  return respuesta.data;
};
