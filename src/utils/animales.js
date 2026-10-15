export const textoEdad = (edad) => {
  if (edad === 0) return 'Menos de 1 año';
  return edad === 1 ? '1 año' : `${edad} años`;
};
