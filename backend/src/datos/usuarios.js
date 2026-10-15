import bcrypt from 'bcryptjs';

// Roles del sistema
export const ROLES = {
  ADMINISTRADOR: 'administrador',
  ADOPTANTE: 'adoptante',
};

// Usuarios de prueba guardados en memoria
// Las contraseñas se guardan como hash
// Al reiniciar el servidor los datos vuelven a este estado inicial

export const usuarios = [
  {
    id: 1,
    nombre: 'Coordinación de Adopciones',
    correo: 'admin@vozanimal.pe',
    passwordHash: bcrypt.hashSync('Admin123', 10),
    rol: ROLES.ADMINISTRADOR,
    dni: '40000001',
    telefono: '912345678',
    direccion: 'Albergue Voz Animal, Chilca',
    fotoUrl: null,
  },
  {
    id: 2,
    nombre: 'Marisol Gonzales',
    correo: 'marisol@gmail.com',
    passwordHash: bcrypt.hashSync('Adopta123', 10),
    rol: ROLES.ADOPTANTE,
    dni: '70000002',
    telefono: '956789123',
    direccion: 'Jr. Las Flores 123, Los Olivos',
    fotoUrl: null,
  },
  {
    id: 3,
    nombre: 'Luis Pérez',
    correo: 'luis@correo.com',
    passwordHash: bcrypt.hashSync('Adopta123', 10),
    rol: ROLES.ADOPTANTE,
    dni: '70000003',
    telefono: '987654321',
    direccion: 'Av. Los Olivos 456, San Martín de Porres',
    fotoUrl: null,
  },
];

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
});
