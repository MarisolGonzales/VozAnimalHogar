import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

const OPCIONES_FOTO = {
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.5,
  base64: true,
};

// Ambas funciones devuelven { uri, base64 } o null si el usuario cancela
const tomarFoto = async () => {
  const permiso = await ImagePicker.requestCameraPermissionsAsync();
  if (!permiso.granted) {
    Alert.alert(
      'Permiso necesario',
      'Para tomar una foto, permite el acceso a la cámara en los ajustes del celular.'
    );
    return null;
  }
  const resultado = await ImagePicker.launchCameraAsync(OPCIONES_FOTO);
  return resultado.canceled ? null : resultado.assets[0];
};

const elegirDeGaleria = async () => {
  const resultado = await ImagePicker.launchImageLibraryAsync({
    ...OPCIONES_FOTO,
    mediaTypes: ['images'],
  });
  return resultado.canceled ? null : resultado.assets[0];
};

// Pregunta si usar la cámara o la galería y llama a alSeleccionar con la foto elegida
export const pedirFoto = (titulo, alSeleccionar) => {
  const usar = async (obtenerFoto) => {
    const foto = await obtenerFoto();
    if (foto) alSeleccionar(foto);
  };

  Alert.alert(titulo, '¿Cómo quieres agregar la foto?', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Galería', onPress: () => usar(elegirDeGaleria) },
    { text: 'Cámara', onPress: () => usar(tomarFoto) },
  ]);
};
