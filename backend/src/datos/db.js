import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import { fechaDesdeHoy } from '../fechas.js';

// Toda la información se guarda en este archivo SQLite, así ya no se pierde al apagar el servidor
const RUTA_BD = path.join(import.meta.dirname, '..', '..', 'vozanimal.db');

export const bd = new DatabaseSync(RUTA_BD);

// Necesario para que al eliminar un animal se eliminen también sus seguimientos
bd.exec('PRAGMA foreign_keys = ON');


bd.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    correo TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    rol TEXT NOT NULL,
    dni TEXT NOT NULL UNIQUE,
    telefono TEXT NOT NULL,
    direccion TEXT NOT NULL,
    fotoUrl TEXT,
    activo INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS animales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    especie TEXT NOT NULL,
    raza TEXT NOT NULL,
    edad INTEGER NOT NULL,
    sexo TEXT NOT NULL,
    estadoSalud TEXT NOT NULL,
    fechaAdopcion TEXT NOT NULL,
    adoptanteId INTEGER NOT NULL REFERENCES usuarios(id),
    estadoCaso TEXT NOT NULL DEFAULT 'activo',
    fotoUrl TEXT
  );

  CREATE TABLE IF NOT EXISTS seguimientos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    animalId INTEGER NOT NULL REFERENCES animales(id) ON DELETE CASCADE,
    fecha TEXT NOT NULL,
    hora TEXT NOT NULL,
    tipo TEXT NOT NULL,
    realizado INTEGER NOT NULL DEFAULT 0
  );
`);

const contarFilas = (tabla) => bd.prepare(`SELECT COUNT(*) AS total FROM ${tabla}`).get().total;

// Datos de prueba. Solo se insertan la primera vez, cuando la base de datos está vacía.
if (contarFilas('usuarios') === 0) {
  const insertarUsuario = bd.prepare(
    `INSERT INTO usuarios (id, nombre, correo, passwordHash, rol, dni, telefono, direccion)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insertarUsuario.run(1, 'Coordinación de Adopciones', 'admin@vozanimal.pe', bcrypt.hashSync('Admin123', 10), 'administrador', '40000001', '912345678', 'Albergue Voz Animal, Chilca');
  insertarUsuario.run(2, 'Marisol Gonzales', 'marisol@gmail.com', bcrypt.hashSync('Adopta123', 10), 'adoptante', '70000002', '956789123', 'Jr. Las Flores 123, Los Olivos');
  insertarUsuario.run(3, 'Luis Pérez', 'luis@correo.com', bcrypt.hashSync('Adopta123', 10), 'adoptante', '70000003', '987654321', 'Av. Los Olivos 456, San Martín de Porres');

  const insertarAnimal = bd.prepare(
    `INSERT INTO animales (id, nombre, especie, raza, edad, sexo, estadoSalud, fechaAdopcion, adoptanteId, estadoCaso)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insertarAnimal.run(1, 'Luna', 'perro', 'Mestiza', 2, 'hembra', 'Sana, esterilizada y vacunada', '2026-06-15', 2, 'activo');
  insertarAnimal.run(2, 'Michi', 'gato', 'Común europeo', 1, 'macho', 'Sano y esterilizado', '2026-08-02', 2, 'activo');
  insertarAnimal.run(3, 'Rocky', 'perro', 'Mestizo', 4, 'macho', 'En tratamiento por dermatitis', '2026-03-10', 3, 'activo');
  insertarAnimal.run(4, 'Nala', 'gato', 'Siamés', 3, 'hembra', 'Sana', '2025-11-20', 3, 'cerrado');
  insertarAnimal.run(5, 'Toby', 'perro', 'Mestizo', 1, 'macho', 'Sano y vacunado', '2026-09-01', 3, 'devolucion');

  // Las fechas se calculan desde hoy para que siempre haya un seguimiento vencido y otros pendientes
  const insertarSeguimiento = bd.prepare(
    `INSERT INTO seguimientos (animalId, fecha, hora, tipo, realizado) VALUES (?, ?, ?, ?, ?)`
  );
  insertarSeguimiento.run(1, fechaDesdeHoy(-120), '10:00', 'visita', 1);
  insertarSeguimiento.run(1, fechaDesdeHoy(4), '15:30', 'visita', 0);
  insertarSeguimiento.run(2, fechaDesdeHoy(12), '11:00', 'llamada', 0);
  insertarSeguimiento.run(3, fechaDesdeHoy(-3), '09:00', 'visita', 0);

  console.log('Base de datos creada con los datos de prueba.');
}
