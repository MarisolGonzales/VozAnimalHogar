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

// App.js registra aquí qué hacer cuando el servidor rechaza la sesión
let alTerminarLaSesion = null;

export const avisarSiTerminaLaSesion = (funcion) => {
  alTerminarLaSesion = funcion;
};

// Un 401 significa que el token venció o que la cuenta ya no tiene acceso, así que se cierra
// la sesión. Las pantallas de acceso quedan fuera porque muestran su propio mensaje.
cliente.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const esPantallaDeAcceso = error.config?.url?.startsWith('/auth/');
    if (error.response?.status === 401 && !esPantallaDeAcceso && alTerminarLaSesion) {
      alTerminarLaSesion(error.response.data?.mensaje);
    }
    return Promise.reject(error);
  }
);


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
