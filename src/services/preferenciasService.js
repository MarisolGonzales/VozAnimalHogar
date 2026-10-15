import AsyncStorage from '@react-native-async-storage/async-storage';

const CLAVE_PREFERENCIAS = 'preferencias';

const PREFERENCIAS_INICIALES = {
  recordatorios: true,
  ubicacionPorDefecto: false,
};

// Las preferencias se guardan solo en este celular
export const obtenerPreferencias = async () => {
  const datos = await AsyncStorage.getItem(CLAVE_PREFERENCIAS);
  return datos ? { ...PREFERENCIAS_INICIALES, ...JSON.parse(datos) } : PREFERENCIAS_INICIALES;
};

export const guardarPreferencias = async (preferencias) => {
  await AsyncStorage.setItem(CLAVE_PREFERENCIAS, JSON.stringify(preferencias));
};
