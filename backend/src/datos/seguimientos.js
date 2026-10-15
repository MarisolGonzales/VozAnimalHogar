export const TIPOS_SEGUIMIENTO = ['visita', 'llamada'];

// Seguimientos programados de prueba (en memoria). La hora va en formato de 24 horas.
export const seguimientos = [
  { id: 1, animalId: 1, fecha: '2026-07-15', hora: '10:00', tipo: 'visita', realizado: true },
  { id: 2, animalId: 1, fecha: '2026-10-20', hora: '15:30', tipo: 'visita', realizado: false },
  { id: 3, animalId: 2, fecha: '2026-11-05', hora: '11:00', tipo: 'llamada', realizado: false },
  { id: 4, animalId: 3, fecha: '2026-10-10', hora: '09:00', tipo: 'visita', realizado: false },
];
