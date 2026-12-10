import { COLORES } from './colores';

// Deben coincidir con los valores del backend (backend/src/datos/animales.js)
export const ESPECIES = {
  perro: 'Perro',
  gato: 'Gato',
};

export const SEXOS = {
  macho: 'Macho',
  hembra: 'Hembra',
};

export const ESTADOS_CASO = {
  activo: { nombre: 'Activo', fondo: COLORES.exitoFondo, texto: COLORES.exito },
  cerrado: { nombre: 'Seguimiento finalizado', fondo: COLORES.neutroFondo, texto: COLORES.neutro },
  devolucion: { nombre: 'En devolución', fondo: COLORES.errorFondo, texto: COLORES.error },
};
