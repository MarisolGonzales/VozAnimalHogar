// Deben coincidir con los valores del backend (backend/src/datos/seguimientos.js)
export const TIPOS_SEGUIMIENTO = {
  visita: 'Visita domiciliaria',
  llamada: 'Llamada telefónica',
};

export const ESTADOS_SEGUIMIENTO = {
  pendiente: { nombre: 'Pendiente', fondo: '#FFF4D6', texto: '#7A5300' },
  vencido: { nombre: 'Vencido', fondo: '#FDECEA', texto: '#B3261E' },
  realizado: { nombre: 'Realizado', fondo: '#E3F4E8', texto: '#1E6B3A' },
};
