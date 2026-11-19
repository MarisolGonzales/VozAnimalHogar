import { bd } from './db.js';

// Roles del sistema
export const ROLES = {
  ADMINISTRADOR: 'administrador',
  ADOPTANTE: 'adoptante',
};

// En la base de datos "activo" es 0 o 1
const aUsuario = (fila) => (fila ? { ...fila, activo: fila.activo === 1 } : null);

export const listarUsuarios = ({ rol, activo } = {}) => {
  let consulta = 'SELECT * FROM usuarios WHERE 1 = 1';
  const valores = [];

  if (rol) {
    consulta += ' AND rol = ?';
    valores.push(rol);
  }
  if (activo !== undefined) {
    consulta += ' AND activo = ?';
    valores.push(activo ? 1 : 0);
  }

  return bd.prepare(`${consulta} ORDER BY nombre`).all(...valores).map(aUsuario);
};

export const buscarUsuario = (id) =>
  aUsuario(bd.prepare('SELECT * FROM usuarios WHERE id = ?').get(id));

export const buscarUsuarioPorCorreo = (correo) =>
  aUsuario(bd.prepare('SELECT * FROM usuarios WHERE correo = ?').get(correo));

export const existeCorreo = (correo) =>
  bd.prepare('SELECT id FROM usuarios WHERE correo = ?').get(correo) !== undefined;

export const existeDni = (dni) =>
  bd.prepare('SELECT id FROM usuarios WHERE dni = ?').get(dni) !== undefined;

export const crearUsuario = ({ nombre, correo, passwordHash, rol, dni, telefono, direccion }) => {
  const resultado = bd
    .prepare(
      `INSERT INTO usuarios (nombre, correo, passwordHash, rol, dni, telefono, direccion)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(nombre, correo, passwordHash, rol, dni, telefono, direccion);

  return buscarUsuario(Number(resultado.lastInsertRowid));
};

export const actualizarPerfil = (id, { nombre, telefono, direccion }) => {
  bd.prepare('UPDATE usuarios SET nombre = ?, telefono = ?, direccion = ? WHERE id = ?')
    .run(nombre, telefono, direccion, id);
  return buscarUsuario(id);
};

export const actualizarPassword = (id, passwordHash) => {
  bd.prepare('UPDATE usuarios SET passwordHash = ? WHERE id = ?').run(passwordHash, id);
};

export const actualizarFotoUsuario = (id, fotoUrl) => {
  bd.prepare('UPDATE usuarios SET fotoUrl = ? WHERE id = ?').run(fotoUrl, id);
  return buscarUsuario(id);
};

// Desactivar un usuario le quita el acceso sin borrar su información; restaurarlo se lo devuelve
export const actualizarEstadoUsuario = (id, activo) => {
  bd.prepare('UPDATE usuarios SET activo = ? WHERE id = ?').run(activo ? 1 : 0, id);
  return buscarUsuario(id);
};

export const actualizarRolUsuario = (id, rol) => {
  bd.prepare('UPDATE usuarios SET rol = ? WHERE id = ?').run(rol, id);
  return buscarUsuario(id);
};

export const contarUsuariosPorRol = (rol, activo = true) =>
  bd.prepare('SELECT COUNT(*) AS total FROM usuarios WHERE rol = ? AND activo = ?')
    .get(rol, activo ? 1 : 0).total;

export const contarUsuariosInactivos = () =>
  bd.prepare('SELECT COUNT(*) AS total FROM usuarios WHERE activo = 0').get().total;

// Devuelve los datos del usuario sin el hash de la contraseña
export const datosPublicos = (usuario) => ({
  id: usuario.id,
  nombre: usuario.nombre,
  correo: usuario.correo,
  rol: usuario.rol,
  dni: usuario.dni ?? '',
  telefono: usuario.telefono ?? '',
  direccion: usuario.direccion ?? '',
  fotoUrl: usuario.fotoUrl ?? null,
  activo: usuario.activo,
});
