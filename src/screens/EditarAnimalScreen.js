import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';

import BotonPrincipal from '../components/BotonPrincipal';
import CampoFecha from '../components/CampoFecha';
import CampoTexto from '../components/CampoTexto';
import MensajeError from '../components/MensajeError';
import Selector from '../components/Selector';
import { COLORES } from '../constants/colores';
import { ESPECIES, SEXOS } from '../constants/animales';
import { actualizarAnimal } from '../services/animalService';
import { mensajeDeError } from '../api/cliente';
import { fechaAIso } from '../utils/fechas';

const aOpciones = (objeto) =>
  Object.entries(objeto).map(([valor, etiqueta]) => ({ valor, etiqueta }));

export default function EditarAnimalScreen({ route, navigation }) {
  const { animal } = route.params;

  // Los campos empiezan con los datos que ya tiene el animal
  const [nombre, setNombre] = useState(animal.nombre);
  const [especie, setEspecie] = useState(animal.especie);
  const [raza, setRaza] = useState(animal.raza);
  const [edad, setEdad] = useState(String(animal.edad));
  const [sexo, setSexo] = useState(animal.sexo);
  const [estadoSalud, setEstadoSalud] = useState(animal.estadoSalud);
  const [fechaAdopcion, setFechaAdopcion] = useState(new Date(`${animal.fechaAdopcion}T00:00:00`));

  const [errores, setErrores] = useState({});
  const [mensajeServidor, setMensajeServidor] = useState('');
  const [cargando, setCargando] = useState(false);

  const limpiarError = (campo) => {
    setErrores({ ...errores, [campo]: null });
  };

  const validar = () => {
    const nuevosErrores = {};
    const edadNumero = Number(edad);

    if (nombre.trim() === '') nuevosErrores.nombre = 'Ingresa el nombre.';
    if (raza.trim() === '') nuevosErrores.raza = 'Ingresa la raza (por ejemplo, Mestizo).';
    if (edad.trim() === '' || !Number.isInteger(edadNumero) || edadNumero > 30) {
      nuevosErrores.edad = 'Ingresa una edad entre 0 y 30 años.';
    }
    if (estadoSalud.trim() === '') nuevosErrores.estadoSalud = 'Describe su estado de salud.';

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const guardar = async () => {
    setMensajeServidor('');
    if (!validar()) return;

    setCargando(true);
    try {
      const actualizado = await actualizarAnimal(animal.id, {
        nombre: nombre.trim(),
        especie,
        raza: raza.trim(),
        edad: Number(edad),
        sexo,
        estadoSalud: estadoSalud.trim(),
        fechaAdopcion: fechaAIso(fechaAdopcion),
      });
      Alert.alert('Datos actualizados', `Los datos de ${actualizado.nombre} se guardaron.`, [
        { text: 'Aceptar', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      setMensajeServidor(mensajeDeError(error));
    } finally {
      setCargando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <MensajeError mensaje={mensajeServidor} />

        <CampoTexto
          etiqueta="Nombre"
          icono="paw-outline"
          placeholder="Nombre del animal"
          value={nombre}
          onChangeText={(texto) => {
            setNombre(texto);
            limpiarError('nombre');
          }}
          error={errores.nombre}
          autoCapitalize="words"
        />

        <Selector etiqueta="Especie" opciones={aOpciones(ESPECIES)} valor={especie} onCambiar={setEspecie} />

        <CampoTexto
          etiqueta="Raza"
          icono="ribbon-outline"
          placeholder="Mestizo"
          value={raza}
          onChangeText={(texto) => {
            setRaza(texto);
            limpiarError('raza');
          }}
          error={errores.raza}
          autoCapitalize="words"
        />

        <CampoTexto
          etiqueta="Edad (años)"
          icono="calendar-outline"
          placeholder="0 si tiene menos de un año"
          value={edad}
          onChangeText={(texto) => {
            setEdad(texto);
            limpiarError('edad');
          }}
          error={errores.edad}
          keyboardType="number-pad"
          maxLength={2}
        />

        <Selector etiqueta="Sexo" opciones={aOpciones(SEXOS)} valor={sexo} onCambiar={setSexo} />

        <CampoTexto
          etiqueta="Estado de salud"
          icono="medkit-outline"
          placeholder="Sano, esterilizado y vacunado"
          value={estadoSalud}
          onChangeText={(texto) => {
            setEstadoSalud(texto);
            limpiarError('estadoSalud');
          }}
          error={errores.estadoSalud}
        />

        <CampoFecha
          etiqueta="Fecha de adopción"
          valor={fechaAdopcion}
          onCambiar={setFechaAdopcion}
          fechaMaxima={new Date()}
        />

        <Text style={styles.nota}>
          El adoptante y la foto no se cambian desde aquí. La foto se toca en la ficha del animal.
        </Text>

        <BotonPrincipal titulo="Guardar cambios" onPress={guardar} cargando={cargando} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORES.fondo,
  },
  contenido: {
    padding: 24,
  },
  nota: {
    fontSize: 13,
    color: COLORES.textoSuave,
    marginBottom: 20,
  },
});
