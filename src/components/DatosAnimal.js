import FilaDato from './FilaDato';
import { ESPECIES, SEXOS } from '../constants/animales';
import { formatearFecha } from '../utils/fechas';
import { textoEdad } from '../utils/animales';

export default function DatosAnimal({ animal }) {
  return (
    <>
      <FilaDato icono="paw-outline" etiqueta="Especie y raza" valor={`${ESPECIES[animal.especie]} · ${animal.raza}`} />
      <FilaDato icono="calendar-outline" etiqueta="Edad" valor={textoEdad(animal.edad)} />
      <FilaDato icono="male-female-outline" etiqueta="Sexo" valor={SEXOS[animal.sexo]} />
      <FilaDato icono="medkit-outline" etiqueta="Estado de salud" valor={animal.estadoSalud} />
      <FilaDato icono="home-outline" etiqueta="Fecha de adopción" valor={formatearFecha(animal.fechaAdopcion)} />
    </>
  );
}
