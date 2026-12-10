import { fechaAIso } from './fechas';

export const textoEdad = (edad) => {
  if (edad === 0) return 'Menos de 1 año';
  return edad === 1 ? '1 año' : `${edad} años`;
};

// Valores del formulario: vacíos al registrar o con los datos del animal al editar
export const valoresIniciales = (animal) => ({
  nombre: animal?.nombre ?? '',
  especie: animal?.especie ?? 'perro',
  raza: animal?.raza ?? '',
  edad: animal ? String(animal.edad) : '',
  sexo: animal?.sexo ?? 'hembra',
  estadoSalud: animal?.estadoSalud ?? '',
  fechaAdopcion: animal ? new Date(`${animal.fechaAdopcion}T00:00:00`) : new Date(),
});

export const validarAnimal = (valores) => {
  const errores = {};
  const edad = Number(valores.edad);

  if (valores.nombre.trim() === '') errores.nombre = 'Ingresa el nombre.';
  if (valores.raza.trim() === '') errores.raza = 'Ingresa la raza (por ejemplo, Mestizo).';
  if (valores.edad.trim() === '' || !Number.isInteger(edad) || edad > 30) {
    errores.edad = 'Ingresa una edad entre 0 y 30 años.';
  }
  if (valores.estadoSalud.trim() === '') errores.estadoSalud = 'Describe su estado de salud.';

  return errores;
};

// Convierte los valores del formulario al formato que espera la API
export const datosAnimal = (valores) => ({
  nombre: valores.nombre.trim(),
  especie: valores.especie,
  raza: valores.raza.trim(),
  edad: Number(valores.edad),
  sexo: valores.sexo,
  estadoSalud: valores.estadoSalud.trim(),
  fechaAdopcion: fechaAIso(valores.fechaAdopcion),
});
