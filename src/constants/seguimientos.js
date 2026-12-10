import { COLORES } from './colores';

// Deben coincidir con los valores del backend (backend/src/datos/seguimientos.js)
export const TIPOS_SEGUIMIENTO = {
  visita: 'Visita domiciliaria',
  llamada: 'Llamada telefónica',
};

export const ESTADOS_SEGUIMIENTO = {
  pendiente: { nombre: 'Pendiente', fondo: COLORES.avisoFondo, texto: COLORES.aviso },
  vencido: { nombre: 'Vencido', fondo: COLORES.errorFondo, texto: COLORES.error },
  realizado: { nombre: 'Realizado', fondo: COLORES.exitoFondo, texto: COLORES.exito },
};
