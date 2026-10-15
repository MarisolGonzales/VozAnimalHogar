import axios from 'axios';
import { API_URL } from '../config';
import { obtenerSesion } from '../services/sesionService';


const cliente = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Se adjunta el token
cliente.interceptors.request.use(async (config) => {
  const sesion = await obtenerSesion();
  if (sesion?.token) {
    config.headers.Authorization = `Bearer ${sesion.token}`;
  }
  return config;
});


export const mensajeDeError = (error) => {
  if (error.response) {
    return error.response.data?.mensaje ?? 'Ocurrió un error en el servidor. Inténtalo de nuevo.';
  }
  if (error.request) {
    return 'No se pudo conectar con el servidor. Revisa tu conexión a internet.';
  }
  return 'Ocurrió un error inesperado. Inténtalo de nuevo.';
};

export default cliente;
