import { Router } from 'express';
import { animales, ESPECIES, SEXOS } from '../datos/animales.js';
import { usuarios, ROLES } from '../datos/usuarios.js';
import { seguimientos, TIPOS_SEGUIMIENTO } from '../datos/seguimientos.js';
import { verificarToken, soloAdministrador } from '../middlewares/auth.js';
import { borrarFoto, guardarFoto } from '../fotos.js';

const router = Router();

const dosDigitos = (numero) => String(numero).padStart(2, '0');

// Fecha de hoy como "AAAA-MM-DD"
const hoy = () => {
  const fecha = new Date();
  return `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`;
};

// Fecha y hora actual como "AAAA-MM-DDTHH:MM", para comparar con los seguimientos
const ahora = () => {
  const fecha = new Date();
  return `${hoy()}T${dosDigitos(fecha.getHours())}:${dosDigitos(fecha.getMinutes())}`;
};

const esHoraValida = (texto) => /^([01]\d|2[0-3]):[0-5]\d$/.test(texto ?? '');

const momento = (seguimiento) => `${seguimiento.fecha}T${seguimiento.hora}`;

// Revisa que el texto sea una fecha "AAAA-MM-DD" que exista en el calendario
const esFechaReal = (texto) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto ?? '')) return false;
  const fecha = new Date(`${texto}T00:00:00Z`);
  return !isNaN(fecha) && fecha.toISOString().startsWith(texto);
};

// Un seguimiento no realizado cuya fecha ya pasó está vencido
const conEstado = (seguimiento) => {
  let estado = 'pendiente';
  if (seguimiento.realizado) estado = 'realizado';
  else if (momento(seguimiento) < ahora()) estado = 'vencido';
  return { ...seguimiento, estado };
};

// Agrega los datos del adoptante y el próximo seguimiento pendiente
const conDetalles = (animal) => {
  const adoptante = usuarios.find((u) => u.id === animal.adoptanteId);
  const proximo = seguimientos
    .filter((s) => s.animalId === animal.id && !s.realizado)
    .sort((a, b) => momento(a).localeCompare(momento(b)))[0];

  return {
    ...animal,
    proximoSeguimiento: proximo ? conEstado(proximo) : null,
    adoptante: adoptante
      ? {
          id: adoptante.id,
          nombre: adoptante.nombre,
          correo: adoptante.correo,
          dni: adoptante.dni ?? '',
          telefono: adoptante.telefono ?? '',
          direccion: adoptante.direccion ?? '',
        }
      : null,
  };
};

// El administrador ve todos los animales; el adoptante, solo los suyos
const puedeVer = (usuario, animal) =>
  usuario.rol === ROLES.ADMINISTRADOR || animal.adoptanteId === usuario.id;

// GET /api/animales
router.get('/', verificarToken, (req, res) => {
  const lista = animales
    .filter((animal) => puedeVer(req.usuario, animal))
    .sort((a, b) => b.fechaAdopcion.localeCompare(a.fechaAdopcion))
    .map(conDetalles);

  res.json({ animales: lista });
});

// GET /api/animales/:id
router.get('/:id', verificarToken, (req, res) => {
  const animal = animales.find((a) => a.id === Number(req.params.id));

  if (!animal || !puedeVer(req.usuario, animal)) {
    return res.status(404).json({ mensaje: 'No se encontró el animal.' });
  }

  res.json({ animal: conDetalles(animal) });
});

// POST /api/animales (solo administradores)
router.post('/', verificarToken, soloAdministrador, (req, res) => {
  const { nombre, especie, raza, edad, sexo, estadoSalud, fechaAdopcion, adoptanteId, imagenBase64 } =
    req.body ?? {};

  if (!nombre?.trim() || !raza?.trim() || !estadoSalud?.trim()) {
    return res.status(400).json({ mensaje: 'Completa todos los campos.' });
  }
  if (!ESPECIES.includes(especie)) {
    return res.status(400).json({ mensaje: 'La especie no es válida.' });
  }
  if (!SEXOS.includes(sexo)) {
    return res.status(400).json({ mensaje: 'El sexo no es válido.' });
  }
  if (!Number.isInteger(edad) || edad < 0 || edad > 30) {
    return res.status(400).json({ mensaje: 'La edad debe ser un número entre 0 y 30.' });
  }
  if (!esFechaReal(fechaAdopcion) || fechaAdopcion > hoy()) {
    return res.status(400).json({ mensaje: 'La fecha de adopción no es válida.' });
  }

  const adoptante = usuarios.find((u) => u.id === adoptanteId && u.rol === ROLES.ADOPTANTE);
  if (!adoptante) {
    return res.status(400).json({ mensaje: 'Selecciona un adoptante válido.' });
  }

  const id = Math.max(0, ...animales.map((a) => a.id)) + 1;
  const nuevoAnimal = {
    id,
    nombre: nombre.trim(),
    especie,
    raza: raza.trim(),
    edad,
    sexo,
    estadoSalud: estadoSalud.trim(),
    fechaAdopcion,
    adoptanteId,
    estadoCaso: 'activo',
    fotoUrl: imagenBase64 ? guardarFoto(imagenBase64, `animal-${id}`) : null,
  };
  animales.push(nuevoAnimal);

  res.status(201).json({ animal: conDetalles(nuevoAnimal) });
});

// PUT /api/animales/:id/foto (el administrador o el adoptante de ese animal)
router.put('/:id/foto', verificarToken, (req, res) => {
  const animal = animales.find((a) => a.id === Number(req.params.id));
  if (!animal || !puedeVer(req.usuario, animal)) {
    return res.status(404).json({ mensaje: 'No se encontró el animal.' });
  }

  const { imagenBase64 } = req.body ?? {};
  if (!imagenBase64) {
    return res.status(400).json({ mensaje: 'No se recibió ninguna imagen.' });
  }

  borrarFoto(animal.fotoUrl);
  animal.fotoUrl = guardarFoto(imagenBase64, `animal-${animal.id}`);

  res.json({ animal: conDetalles(animal) });
});

// GET /api/animales/:id/seguimientos
router.get('/:id/seguimientos', verificarToken, (req, res) => {
  const animal = animales.find((a) => a.id === Number(req.params.id));
  if (!animal || !puedeVer(req.usuario, animal)) {
    return res.status(404).json({ mensaje: 'No se encontró el animal.' });
  }

  const lista = seguimientos
    .filter((s) => s.animalId === animal.id)
    .sort((a, b) => momento(b).localeCompare(momento(a)))
    .map(conEstado);

  res.json({ seguimientos: lista });
});

// POST /api/animales/:id/seguimientos (solo administradores)
router.post('/:id/seguimientos', verificarToken, soloAdministrador, (req, res) => {
  const animal = animales.find((a) => a.id === Number(req.params.id));
  if (!animal) {
    return res.status(404).json({ mensaje: 'No se encontró el animal.' });
  }
  if (animal.estadoCaso !== 'activo') {
    return res.status(400).json({ mensaje: 'Solo se programan seguimientos para casos activos.' });
  }

  const { fecha, hora, tipo } = req.body ?? {};

  if (!esFechaReal(fecha) || !esHoraValida(hora)) {
    return res.status(400).json({ mensaje: 'La fecha o la hora no son válidas.' });
  }
  if (`${fecha}T${hora}` < ahora()) {
    return res.status(400).json({ mensaje: 'La fecha y la hora deben ser futuras.' });
  }
  if (!TIPOS_SEGUIMIENTO.includes(tipo)) {
    return res.status(400).json({ mensaje: 'El tipo de seguimiento no es válido.' });
  }

  const nuevoSeguimiento = {
    id: Math.max(0, ...seguimientos.map((s) => s.id)) + 1,
    animalId: animal.id,
    fecha,
    hora,
    tipo,
    realizado: false,
  };
  seguimientos.push(nuevoSeguimiento);

  res.status(201).json({ seguimiento: conEstado(nuevoSeguimiento) });
});

export default router;
