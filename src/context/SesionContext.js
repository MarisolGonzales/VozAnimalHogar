import { createContext, useContext } from 'react';

// Comparte la sesión con todas las pantallas sin pasarla por props.
// { usuario, abrirSesion, cerrarSesion, actualizarUsuario }
export const SesionContext = createContext(null);

export const useSesion = () => useContext(SesionContext);
