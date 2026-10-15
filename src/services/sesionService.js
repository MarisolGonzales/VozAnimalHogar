import AsyncStorage from '@react-native-async-storage/async-storage';

const CLAVE_SESION = 'sesion';

// Guarda { token, usuario } en el celular para no pedir login cada vez
export const guardarSesion = async (sesion) => {
  await AsyncStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
};

// Devuelve { token, usuario } o null si no hay sesión guardada
export const obtenerSesion = async () => {
  const datos = await AsyncStorage.getItem(CLAVE_SESION);
  return datos ? JSON.parse(datos) : null;
};

export const borrarSesion = async () => {
  await AsyncStorage.removeItem(CLAVE_SESION);
};
