const dosDigitos = (numero) => String(numero).padStart(2, '0');

const comoTexto = (fecha) =>
  `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`;

// Fecha de hoy como "AAAA-MM-DD"
export const hoy = () => comoTexto(new Date());

// Fecha y hora actual como "AAAA-MM-DDTHH:MM", para comparar con los seguimientos
export const ahora = () => {
  const fecha = new Date();
  return `${hoy()}T${dosDigitos(fecha.getHours())}:${dosDigitos(fecha.getMinutes())}`;
};

// Fecha a unos días de hoy, se usa para los datos de prueba
export const fechaDesdeHoy = (dias) => {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  return comoTexto(fecha);
};

// Revisa que el texto sea una fecha "AAAA-MM-DD" que exista en el calendario
export const esFechaReal = (texto) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto ?? '')) return false;
  const fecha = new Date(`${texto}T00:00:00Z`);
  return !isNaN(fecha) && fecha.toISOString().startsWith(texto);
};

export const esHoraValida = (texto) => /^([01]\d|2[0-3]):[0-5]\d$/.test(texto ?? '');

export const momento = (seguimiento) => `${seguimiento.fecha}T${seguimiento.hora}`;
