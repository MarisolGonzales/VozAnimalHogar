const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const esCorreoValido = (correo) => FORMATO_CORREO.test(correo);

export const esDniValido = (dni) => /^\d{8}$/.test(dni);

export const esCelularValido = (celular) => /^9\d{8}$/.test(celular);

// Mínimo 8 caracteres, con mayúscula, minúscula y número
export const esPasswordSegura = (password) =>
  password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /[0-9]/.test(password);

export const MENSAJE_PASSWORD_INSEGURA =
  'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número.';
