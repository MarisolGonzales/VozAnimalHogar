import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import BotonPrincipal from '../components/BotonPrincipal';
import CamposAnimal from '../components/CamposAnimal';
import MensajeError from '../components/MensajeError';
import { COLORES } from '../constants/colores';
import { actualizarAnimal, obtenerAnimal } from '../services/animalService';
import { mensajeDeError } from '../api/cliente';
import { datosAnimal, validarAnimal, valoresIniciales } from '../utils/animales';

export default function EditarAnimalScreen({ route, navigation }) {
  const { id } = route.params;
  const [valores, setValores] = useState(null);
  const [errores, setErrores] = useState({});
  const [mensajeServidor, setMensajeServidor] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    const cargarAnimal = async () => {
      try {
        setValores(valoresIniciales(await obtenerAnimal(id)));
      } catch (error) {
        setMensajeServidor(mensajeDeError(error));
      }
    };
    cargarAnimal();
  }, [id]);

  const cambiar = (campo, valor) => {
    setValores((actuales) => ({ ...actuales, [campo]: valor }));
    setErrores((actuales) => ({ ...actuales, [campo]: null }));
  };

  const guardar = async () => {
    setMensajeServidor('');
    const nuevosErrores = validarAnimal(valores);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setCargando(true);
    try {
      const actualizado = await actualizarAnimal(id, datosAnimal(valores));
      Alert.alert('Datos actualizados', `Los datos de ${actualizado.nombre} se guardaron.`, [
        { text: 'Aceptar', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      setMensajeServidor(mensajeDeError(error));
    } finally {
      setCargando(false);
    }
  };

  if (!valores) {
    return (
      <View style={styles.centrado}>
        {mensajeServidor === '' ? (
          <ActivityIndicator size="large" color={COLORES.primario} />
        ) : (
          <MensajeError mensaje={mensajeServidor} />
        )}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <MensajeError mensaje={mensajeServidor} />

        <CamposAnimal valores={valores} errores={errores} onCambiar={cambiar} />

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
  centrado: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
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
