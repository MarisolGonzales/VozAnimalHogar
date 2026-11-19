import fs from 'node:fs';
import express from 'express';
import authRutas from './rutas/auth.js';
import usuariosRutas from './rutas/usuarios.js';
import animalesRutas from './rutas/animales.js';
import panelRutas from './rutas/panel.js';
import { PUERTO, CARPETA_FOTOS } from './config.js';

const app = express();

// Permite leer el cuerpo de las peticiones en formato JSON.
// El límite es mayor al normal porque las fotos llegan en base64.
app.use(express.json({ limit: '10mb' }));

// Las fotos guardadas se pueden ver en http://IP:3000/uploads/nombre.jpg
fs.mkdirSync(CARPETA_FOTOS, { recursive: true });
app.use('/uploads', express.static(CARPETA_FOTOS));

// Ruta de prueba para comprobar desde el navegador que el servidor responde
app.get('/api', (req, res) => {
  res.json({ mensaje: 'API de Voz Animal Hogar funcionando' });
});

app.use('/api/auth', authRutas);
app.use('/api/usuarios', usuariosRutas);
app.use('/api/animales', animalesRutas);
app.use('/api/panel', panelRutas);

app.use((req, res) => {
  res.status(404).json({ mensaje: 'Esta función no está disponible en el servidor.' });
});

// '0.0.0.0' permite que el celular se conecte usando la IP de la PC
app.listen(PUERTO, '0.0.0.0', () => {
  console.log(`API escuchando en http://localhost:${PUERTO}/api`);
});
