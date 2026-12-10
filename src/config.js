import Constants from 'expo-constants';

// En el celular, "localhost" apunta al propio celular y no a la PC
const ipDeLaPC = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';

// En el APK se usa la API publicada; con Expo Go, la de la PC
export const SERVIDOR_URL = process.env.EXPO_PUBLIC_SERVIDOR_URL ?? `http://${ipDeLaPC}:3000`;
export const API_URL = `${SERVIDOR_URL}/api`;
