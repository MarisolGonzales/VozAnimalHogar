import Constants from 'expo-constants';

// En el celular, "localhost" apunta al propio celular y no a la PC
const ipDeLaPC = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';

export const SERVIDOR_URL = `http://${ipDeLaPC}:3000`;
export const API_URL = `${SERVIDOR_URL}/api`;
