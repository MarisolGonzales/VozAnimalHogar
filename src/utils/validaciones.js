const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const esCorreoValido = (correo) => FORMATO_CORREO.test(correo);

export const esCelularValido = (celular) => /^9\d{8}$/.test(celular);

export const esDniValido = (dni) => /^\d{8}$/.test(dni);

// Devuelve el primer requisito que falta, o null si la contraseña es válida
export const validarPassword = (password) => {
  if (password.length < 8) return 'Debe tener al menos 8 caracteres.';
  if (!/[A-Z]/.test(password)) return 'Debe tener al menos una letra mayúscula.';
  if (!/[a-z]/.test(password)) return 'Debe tener al menos una letra minúscula.';
  if (!/[0-9]/.test(password)) return 'Debe tener al menos un número.';
  return null;
};
