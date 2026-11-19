import { Router } from 'express';
import {
  ESPECIES,
  ESTADOS_CASO,
  SEXOS,
  actualizarAnimal,
  actualizarEstadoCaso,
  actualizarFotoAnimal,
  buscarAnimal,
  crearAnimal,
  eliminarAnimal,
  listarAnimales,
} from '../datos/animales.js';
import { ROLES, buscarUsuario } from '../datos/usuarios.js';
import {
  TIPOS_SEGUIMIENTO,
  actualizarSeguimiento,
  buscarProximoSeguimiento,
  buscarSeguimiento,
  conEstado,
  crearSeguimiento,
  eliminarSeguimiento,
  listarSeguimientos,
  marcarSeguimiento,
} from '../datos/seguimientos.js';
import { verificarToken, soloAdministrador } from '../middlewares/auth.js';
import { borrarFoto, guardarFoto } from '../fotos.js';
import { ahora, esFechaReal, esHoraValida, hoy } from '../fechas.js';

const router = Router();

// Agrega los datos del adoptante y el próximo seguimiento pendiente
const conDetalles = (animal) => {
  const adoptante = buscarUsuario(animal.adoptanteId);
  const proximo = buscarProximoSeguimiento(animal.id);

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

// Devuelve el primer error encontrado, o null si los datos están bien
const revisarDatos = ({ nombre, especie, raza, edad, sexo, estadoSalud, fechaAdopcion }) => {
  if (!nombre?.trim() || !raza?.trim() || !estadoSalud?.trim()) return 'Completa todos los campos.';
  if (!ESPECIES.includes(especie)) return 'La especie no es válida.';
  if (!SEXOS.includes(sexo)) return 'El sexo no es válido.';
  if (!Number.isInteger(edad) || edad < 0 || edad > 30) {
    return 'La edad debe ser un número entre 0 y 30.';
  }
  if (!esFechaReal(fechaAdopcion) || fechaAdopcion > hoy()) return 'La fecha de adopción no es válida.';
  return null;
};

// Busca el animal y revisa que el usuario pueda verlo
const animalDeLaPeticion = (req, res) => {
  const animal = buscarAnimal(Number(req.params.id));
  if (!animal || !puedeVer(req.usuario, animal)) {
    res.status(404).json({ mensaje: 'No se encontró el animal.' });
    return null;
  }
  return animal;
};

// GET /api/animales
router.get('/', verificarToken, (req, res) => {
  const soloDeEsteAdoptante = req.usuario.rol === ROLES.ADOPTANTE ? req.usuario.id : undefined;
  const lista = listarAnimales(soloDeEsteAdoptante).map(conDetalles);

  res.json({ animales: lista });
});

// GET /api/animales/:id
router.get('/:id', verificarToken, (req, res) => {
  const animal = animalDeLaPeticion(req, res);
  if (!animal) return;

  res.json({ animal: conDetalles(animal) });
});

// POST /api/animales (solo administradores)
router.post('/', verificarToken, soloAdministrador, (req, res) => {
  const { nombre, especie, raza, edad, sexo, estadoSalud, fechaAdopcion, adoptanteId, imagenBase64 } =
    req.body ?? {};

  const error = revisarDatos({ nombre, especie, raza, edad, sexo, estadoSalud, fechaAdopcion });
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const adoptante = buscarUsuario(adoptanteId);
  if (!adoptante || adoptante.rol !== ROLES.ADOPTANTE || !adoptante.activo) {
    return res.status(400).json({ mensaje: 'Selecciona un adoptante válido.' });
  }

  let nuevoAnimal = crearAnimal({
    nombre: nombre.trim(),
    especie,
    raza: raza.trim(),
    edad,
    sexo,
    estadoSalud: estadoSalud.trim(),
    fechaAdopcion,
    adoptanteId,
  });

  if (imagenBase64) {
    nuevoAnimal = actualizarFotoAnimal(
      nuevoAnimal.id,
      guardarFoto(imagenBase64, `animal-${nuevoAnimal.id}`)
    );
  }

  res.status(201).json({ animal: conDetalles(nuevoAnimal) });
});

// PUT /api/animales/:id (solo administradores)
router.put('/:id', verificarToken, soloAdministrador, (req, res) => {
  const animal = animalDeLaPeticion(req, res);
  if (!animal) return;

  const { nombre, especie, raza, edad, sexo, estadoSalud, fechaAdopcion } = req.body ?? {};

  const error = revisarDatos({ nombre, especie, raza, edad, sexo, estadoSalud, fechaAdopcion });
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const actualizado = actualizarAnimal(animal.id, {
    nombre: nombre.trim(),
    especie,
    raza: raza.trim(),
    edad,
    sexo,
    estadoSalud: estadoSalud.trim(),
    fechaAdopcion,
  });

  res.json({ animal: conDetalles(actualizado) });
});

// PUT /api/animales/:id/estado (activo, cerrado o devolucion)
router.put('/:id/estado', verificarToken, soloAdministrador, (req, res) => {
  const animal = animalDeLaPeticion(req, res);
  if (!animal) return;

  const { estadoCaso } = req.body ?? {};
  if (!ESTADOS_CASO.includes(estadoCaso)) {
    return res.status(400).json({ mensaje: 'El estado del caso no es válido.' });
  }

  res.json({ animal: conDetalles(actualizarEstadoCaso(animal.id, estadoCaso)) });
});

// DELETE /api/animales/:id (solo administradores)
router.delete('/:id', verificarToken, soloAdministrador, (req, res) => {
  const animal = animalDeLaPeticion(req, res);
  if (!animal) return;

  borrarFoto(animal.fotoUrl);
  eliminarAnimal(animal.id);

  res.json({ mensaje: `${animal.nombre} se eliminó del registro.` });
});

// PUT /api/animales/:id/foto (el administrador o el adoptante de ese animal)
router.put('/:id/foto', verificarToken, (req, res) => {
  const animal = animalDeLaPeticion(req, res);
  if (!animal) return;

  const { imagenBase64 } = req.body ?? {};
  if (!imagenBase64) {
    return res.status(400).json({ mensaje: 'No se recibió ninguna imagen.' });
  }

  borrarFoto(animal.fotoUrl);
  const actualizado = actualizarFotoAnimal(
    animal.id,
    guardarFoto(imagenBase64, `animal-${animal.id}`)
  );

  res.json({ animal: conDetalles(actualizado) });
});

// GET /api/animales/:id/seguimientos
router.get('/:id/seguimientos', verificarToken, (req, res) => {
  const animal = animalDeLaPeticion(req, res);
  if (!animal) return;

  res.json({ seguimientos: listarSeguimientos(animal.id).map(conEstado) });
});

// POST /api/animales/:id/seguimientos (solo administradores)
router.post('/:id/seguimientos', verificarToken, soloAdministrador, (req, res) => {
  const animal = animalDeLaPeticion(req, res);
  if (!animal) return;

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

  const nuevoSeguimiento = crearSeguimiento({ animalId: animal.id, fecha, hora, tipo });

  res.status(201).json({ seguimiento: conEstado(nuevoSeguimiento) });
});

// Busca el seguimiento y revisa que pertenezca al animal de la dirección
const seguimientoDeLaPeticion = (req, res) => {
  const seguimiento = buscarSeguimiento(Number(req.params.seguimientoId));
  if (!seguimiento || seguimiento.animalId !== Number(req.params.id)) {
    res.status(404).json({ mensaje: 'No se encontró el seguimiento.' });
    return null;
  }
  return seguimiento;
};

// PUT /api/animales/:id/seguimientos/:seguimientoId (reprogramar)
router.put('/:id/seguimientos/:seguimientoId', verificarToken, soloAdministrador, (req, res) => {
  const seguimiento = seguimientoDeLaPeticion(req, res);
  if (!seguimiento) return;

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
  if (seguimiento.realizado) {
    return res.status(400).json({ mensaje: 'Un seguimiento realizado ya no se puede reprogramar.' });
  }

  const actualizado = actualizarSeguimiento(seguimiento.id, { fecha, hora, tipo });

  res.json({ seguimiento: conEstado(actualizado) });
});

// PUT /api/animales/:id/seguimientos/:seguimientoId/estado (marcar como realizado o pendiente)
router.put('/:id/seguimientos/:seguimientoId/estado', verificarToken, soloAdministrador, (req, res) => {
  const seguimiento = seguimientoDeLaPeticion(req, res);
  if (!seguimiento) return;

  const { realizado } = req.body ?? {};
  if (typeof realizado !== 'boolean') {
    return res.status(400).json({ mensaje: 'Indica si el seguimiento se realizó.' });
  }

  res.json({ seguimiento: conEstado(marcarSeguimiento(seguimiento.id, realizado)) });
});

// DELETE /api/animales/:id/seguimientos/:seguimientoId
router.delete('/:id/seguimientos/:seguimientoId', verificarToken, soloAdministrador, (req, res) => {
  const seguimiento = seguimientoDeLaPeticion(req, res);
  if (!seguimiento) return;

  eliminarSeguimiento(seguimiento.id);

  res.json({ mensaje: 'El seguimiento se eliminó.' });
});

export default router;
