import CampoFecha from './CampoFecha';
import CampoTexto from './CampoTexto';
import Selector from './Selector';
import { ESPECIES, SEXOS } from '../constants/animales';

const aOpciones = (objeto) =>
  Object.entries(objeto).map(([valor, etiqueta]) => ({ valor, etiqueta }));

// Campos comunes de registrar y editar un animal. "valores" viene de valoresIniciales()
export default function CamposAnimal({ valores, errores, onCambiar }) {
  return (
    <>
      <CampoTexto
        etiqueta="Nombre"
        icono="paw-outline"
        placeholder="Nombre del animal"
        value={valores.nombre}
        onChangeText={(texto) => onCambiar('nombre', texto)}
        error={errores.nombre}
        autoCapitalize="words"
      />

      <Selector
        etiqueta="Especie"
        opciones={aOpciones(ESPECIES)}
        valor={valores.especie}
        onCambiar={(valor) => onCambiar('especie', valor)}
      />

      <CampoTexto
        etiqueta="Raza"
        icono="ribbon-outline"
        placeholder="Mestizo"
        value={valores.raza}
        onChangeText={(texto) => onCambiar('raza', texto)}
        error={errores.raza}
        autoCapitalize="words"
      />

      <CampoTexto
        etiqueta="Edad (años)"
        icono="calendar-outline"
        placeholder="0 si tiene menos de un año"
        value={valores.edad}
        onChangeText={(texto) => onCambiar('edad', texto)}
        error={errores.edad}
        keyboardType="number-pad"
        maxLength={2}
      />

      <Selector
        etiqueta="Sexo"
        opciones={aOpciones(SEXOS)}
        valor={valores.sexo}
        onCambiar={(valor) => onCambiar('sexo', valor)}
      />

      <CampoTexto
        etiqueta="Estado de salud"
        icono="medkit-outline"
        placeholder="Sano, esterilizado y vacunado"
        value={valores.estadoSalud}
        onChangeText={(texto) => onCambiar('estadoSalud', texto)}
        error={errores.estadoSalud}
      />

      <CampoFecha
        etiqueta="Fecha de adopción"
        valor={valores.fechaAdopcion}
        onCambiar={(fecha) => onCambiar('fechaAdopcion', fecha)}
        fechaMaxima={new Date()}
      />
    </>
  );
}
