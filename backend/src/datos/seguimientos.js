import { bd } from './db.js';
import { ahora, momento } from '../fechas.js';

export const TIPOS_SEGUIMIENTO = ['visita', 'llamada'];

// En la base de datos "realizado" es 0 o 1
const aSeguimiento = (fila) => (fila ? { ...fila, realizado: fila.realizado === 1 } : null);

// Un seguimiento no realizado cuya fecha ya pasó está vencido
export const conEstado = (seguimiento) => {
  let estado = 'pendiente';
  if (seguimiento.realizado) estado = 'realizado';
  else if (momento(seguimiento) < ahora()) estado = 'vencido';
  return { ...seguimiento, estado };
};

// Sin animalId devuelve los seguimientos de todos los animales
export const listarSeguimientos = (animalId) => {
  if (animalId) {
    return bd
      .prepare('SELECT * FROM seguimientos WHERE animalId = ? ORDER BY fecha DESC, hora DESC')
      .all(animalId)
      .map(aSeguimiento);
  }
  return bd.prepare('SELECT * FROM seguimientos').all().map(aSeguimiento);
};

// El próximo seguimiento que todavía no se ha realizado
export const buscarProximoSeguimiento = (animalId) =>
  aSeguimiento(
    bd
      .prepare(
        'SELECT * FROM seguimientos WHERE animalId = ? AND realizado = 0 ORDER BY fecha, hora LIMIT 1'
      )
      .get(animalId)
  );

export const buscarSeguimiento = (id) =>
  aSeguimiento(bd.prepare('SELECT * FROM seguimientos WHERE id = ?').get(id));

export const crearSeguimiento = ({ animalId, fecha, hora, tipo }) => {
  const resultado = bd
    .prepare('INSERT INTO seguimientos (animalId, fecha, hora, tipo) VALUES (?, ?, ?, ?)')
    .run(animalId, fecha, hora, tipo);

  return buscarSeguimiento(Number(resultado.lastInsertRowid));
};

export const actualizarSeguimiento = (id, { fecha, hora, tipo }) => {
  bd.prepare('UPDATE seguimientos SET fecha = ?, hora = ?, tipo = ? WHERE id = ?')
    .run(fecha, hora, tipo, id);
  return buscarSeguimiento(id);
};

export const marcarSeguimiento = (id, realizado) => {
  bd.prepare('UPDATE seguimientos SET realizado = ? WHERE id = ?').run(realizado ? 1 : 0, id);
  return buscarSeguimiento(id);
};

export const eliminarSeguimiento = (id) => {
  bd.prepare('DELETE FROM seguimientos WHERE id = ?').run(id);
};
