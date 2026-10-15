import fs from 'node:fs';
import path from 'node:path';
import { CARPETA_FOTOS } from './config.js';

// Guarda una imagen recibida en base64 como .jpg y devuelve su ruta pública
export const guardarFoto = (imagenBase64, prefijo) => {
  const nombreArchivo = `${prefijo}-${Date.now()}.jpg`;
  fs.writeFileSync(path.join(CARPETA_FOTOS, nombreArchivo), Buffer.from(imagenBase64, 'base64'));
  return `/uploads/${nombreArchivo}`;
};

export const borrarFoto = (fotoUrl) => {
  if (fotoUrl) {
    fs.rmSync(path.join(CARPETA_FOTOS, path.basename(fotoUrl)), { force: true });
  }
};
