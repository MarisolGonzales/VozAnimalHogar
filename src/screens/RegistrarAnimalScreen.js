import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import BotonPrincipal from '../components/BotonPrincipal';
import CamposAnimal from '../components/CamposAnimal';
import FotoAnimal from '../components/FotoAnimal';
import MensajeError from '../components/MensajeError';
import SelectorAdoptante from '../components/SelectorAdoptante';
import { COLORES } from '../constants/colores';
import { registrarAnimal } from '../services/animalService';
import { obtenerAdoptantes } from '../services/usuarioService';
import { mensajeDeError } from '../api/cliente';
import { datosAnimal, validarAnimal, valoresIniciales } from '../utils/animales';
import { pedirFoto } from '../utils/fotos';

export default function RegistrarAnimalScreen({ navigation }) {
  const [valores, setValores] = useState(valoresIniciales);
  const [adoptanteId, setAdoptanteId] = useState(null);
  const [foto, setFoto] = useState(null);

  const [adoptantes, setAdoptantes] = useState(null);
  const [errores, setErrores] = useState({});
  const [mensajeServidor, setMensajeServidor] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    const cargarAdoptantes = async () => {
      try {
        setAdoptantes(await obtenerAdoptantes());
      } catch (error) {
        setAdoptantes([]);
        setMensajeServidor(mensajeDeError(error));
      }
    };
    cargarAdoptantes();
  }, []);

  const limpiarError = (campo) => {
    setErrores((actuales) => ({ ...actuales, [campo]: null }));
  };

  const cambiar = (campo, valor) => {
    setValores((actuales) => ({ ...actuales, [campo]: valor }));
    limpiarError(campo);
  };

  const elegirAdoptante = (id) => {
    setAdoptanteId(id);
    limpiarError('adoptante');
  };

  const guardar = async () => {
    setMensajeServidor('');
    const nuevosErrores = validarAnimal(valores);
    if (!adoptanteId) nuevosErrores.adoptante = 'Selecciona al adoptante.';
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setCargando(true);
    try {
      const animal = await registrarAnimal({
        ...datosAnimal(valores),
        adoptanteId,
        imagenBase64: foto?.base64,
      });
      Alert.alert('Animal registrado', `${animal.nombre} se registró correctamente.`, [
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

        <Pressable style={styles.foto} onPress={() => pedirFoto('Foto del animal', setFoto)}>
          <FotoAnimal animal={{ especie: valores.especie }} uri={foto?.uri} tamano={110} />
          <Text style={styles.textoFoto}>{foto ? 'Cambiar foto' : 'Agregar foto (opcional)'}</Text>
        </Pressable>

        <CamposAnimal valores={valores} errores={errores} onCambiar={cambiar} />

        <SelectorAdoptante
          adoptantes={adoptantes}
          valor={adoptanteId}
          onCambiar={elegirAdoptante}
          error={errores.adoptante}
        />

        <View style={styles.boton}>
          <BotonPrincipal titulo="Registrar animal" onPress={guardar} cargando={cargando} />
        </View>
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
  foto: {
    alignItems: 'center',
    marginBottom: 20,
  },
  textoFoto: {
    color: COLORES.primario,
    fontWeight: '600',
    fontSize: 15,
    marginTop: 8,
  },
  boton: {
    marginTop: 16,
  },
});
