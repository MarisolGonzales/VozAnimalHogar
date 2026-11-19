import { bd } from './db.js';

export const ESPECIES = ['perro', 'gato'];
export const SEXOS = ['macho', 'hembra'];
export const ESTADOS_CASO = ['activo', 'cerrado', 'devolucion'];

export const listarAnimales = (adoptanteId) => {
  if (adoptanteId) {
    return bd
      .prepare('SELECT * FROM animales WHERE adoptanteId = ? ORDER BY fechaAdopcion DESC')
      .all(adoptanteId);
  }
  return bd.prepare('SELECT * FROM animales ORDER BY fechaAdopcion DESC').all();
};

export const buscarAnimal = (id) =>
  bd.prepare('SELECT * FROM animales WHERE id = ?').get(id) ?? null;

export const crearAnimal = ({
  nombre,
  especie,
  raza,
  edad,
  sexo,
  estadoSalud,
  fechaAdopcion,
  adoptanteId,
}) => {
  const resultado = bd
    .prepare(
      `INSERT INTO animales (nombre, especie, raza, edad, sexo, estadoSalud, fechaAdopcion, adoptanteId)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(nombre, especie, raza, edad, sexo, estadoSalud, fechaAdopcion, adoptanteId);

  return buscarAnimal(Number(resultado.lastInsertRowid));
};

export const actualizarAnimal = (
  id,
  { nombre, especie, raza, edad, sexo, estadoSalud, fechaAdopcion }
) => {
  bd.prepare(
    `UPDATE animales
     SET nombre = ?, especie = ?, raza = ?, edad = ?, sexo = ?, estadoSalud = ?, fechaAdopcion = ?
     WHERE id = ?`
  ).run(nombre, especie, raza, edad, sexo, estadoSalud, fechaAdopcion, id);

  return buscarAnimal(id);
};

export const actualizarFotoAnimal = (id, fotoUrl) => {
  bd.prepare('UPDATE animales SET fotoUrl = ? WHERE id = ?').run(fotoUrl, id);
  return buscarAnimal(id);
};

export const actualizarEstadoCaso = (id, estadoCaso) => {
  bd.prepare('UPDATE animales SET estadoCaso = ? WHERE id = ?').run(estadoCaso, id);
  return buscarAnimal(id);
};

// Los seguimientos del animal se eliminan solos (ON DELETE CASCADE)
export const eliminarAnimal = (id) => {
  bd.prepare('DELETE FROM animales WHERE id = ?').run(id);
};

export const contarAnimalesDeAdoptante = (adoptanteId) =>
  bd.prepare('SELECT COUNT(*) AS total FROM animales WHERE adoptanteId = ?').get(adoptanteId).total;

// Totales agrupados, para el panel de indicadores
export const contarAnimalesPor = (columna) => {
  const filas = bd.prepare(`SELECT ${columna} AS valor, COUNT(*) AS total FROM animales GROUP BY ${columna}`).all();
  const totales = {};
  filas.forEach((fila) => {
    totales[fila.valor] = fila.total;
  });
  return totales;
};
