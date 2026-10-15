import path from 'node:path';

// Configuración del servidor.
export const PUERTO = process.env.PUERTO || 3000;
export const JWT_SECRETO = process.env.JWT_SECRETO || 'dev-secret';
export const JWT_DURACION = '7d';
export const CARPETA_FOTOS = path.join(import.meta.dirname, '..', 'uploads');
