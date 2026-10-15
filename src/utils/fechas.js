

const dosDigitos = (numero) => String(numero).padStart(2, '0');

export const formatearFecha = (fechaIso) => {
  const [anio, mes, dia] = fechaIso.split('-');
  return `${dia}/${mes}/${anio}`;
};

export const fechaATexto = (fecha) =>
  `${dosDigitos(fecha.getDate())}/${dosDigitos(fecha.getMonth() + 1)}/${fecha.getFullYear()}`;

export const fechaAIso = (fecha) =>
  `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`;

// La hora se guarda en formato de 24 horas ("15:30") y se muestra como "3:30 p. m."
export const fechaAHora = (fecha) =>
  `${dosDigitos(fecha.getHours())}:${dosDigitos(fecha.getMinutes())}`;

export const formatearHora = (hora) => {
  const [horas, minutos] = hora.split(':').map(Number);
  const sufijo = horas < 12 ? 'a. m.' : 'p. m.';
  return `${horas % 12 || 12}:${dosDigitos(minutos)} ${sufijo}`;
};
