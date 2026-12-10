import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import CampoTexto from '../components/CampoTexto';
import BotonPrincipal from '../components/BotonPrincipal';
import MensajeError from '../components/MensajeError';
import Selector from '../components/Selector';
import { COLORES } from '../constants/colores';
import { NOMBRE_ROL, ROLES } from '../constants/roles';
import { registrarUsuario } from '../services/usuarioService';
import { mensajeDeError } from '../api/cliente';
import {
  esCelularValido,
  esCorreoValido,
  esDniValido,
  validarPassword,
} from '../utils/validaciones';

export default function RegistroUsuarioScreen({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [dni, setDni] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [rol, setRol] = useState(ROLES.ADOPTANTE);
  const [errores, setErrores] = useState({});
  const [mensajeServidor, setMensajeServidor] = useState('');
  const [cargando, setCargando] = useState(false);

  const limpiarError = (campo) => {
    setErrores((actuales) => ({ ...actuales, [campo]: null }));
  };

  const validar = () => {
    const nuevosErrores = {};

    if (nombre.trim() === '') {
      nuevosErrores.nombre = 'Ingresa el nombre.';
    }

    if (!esDniValido(dni.trim())) {
      nuevosErrores.dni = 'El DNI debe tener 8 dígitos.';
    }

    if (correo.trim() === '') {
      nuevosErrores.correo = 'Ingresa el correo.';
    } else if (!esCorreoValido(correo.trim())) {
      nuevosErrores.correo = 'El correo no tiene un formato válido.';
    }

    if (!esCelularValido(telefono.trim())) {
      nuevosErrores.telefono = 'Debe tener 9 dígitos y empezar con 9.';
    }

    if (direccion.trim() === '') {
      nuevosErrores.direccion = 'Ingresa la dirección.';
    }

    const errorPassword = password === '' ? 'Ingresa una contraseña.' : validarPassword(password);
    if (errorPassword) {
      nuevosErrores.password = errorPassword;
    }

    if (confirmacion !== password) {
      nuevosErrores.confirmacion = 'Las contraseñas no coinciden.';
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const registrar = async () => {
    setMensajeServidor('');
    if (!validar()) return;

    setCargando(true);
    try {
      const usuario = await registrarUsuario({
        nombre: nombre.trim(),
        dni: dni.trim(),
        correo: correo.trim(),
        telefono: telefono.trim(),
        direccion: direccion.trim(),
        password,
        rol,
      });
      Alert.alert('Usuario registrado', `${usuario.nombre} ya puede iniciar sesión.`, [
        { text: 'Aceptar', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      setMensajeServidor(mensajeDeError(error));
    } finally {
      setCargando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <MensajeError mensaje={mensajeServidor} />

        <CampoTexto
          etiqueta="Nombre completo"
          icono="person-outline"
          placeholder="Nombres y apellidos"
          value={nombre}
          onChangeText={(texto) => {
            setNombre(texto);
            limpiarError('nombre');
          }}
          error={errores.nombre}
          autoCapitalize="words"
        />

        <CampoTexto
          etiqueta="DNI"
          icono="card-outline"
          placeholder="8 dígitos"
          value={dni}
          onChangeText={(texto) => {
            setDni(texto);
            limpiarError('dni');
          }}
          error={errores.dni}
          keyboardType="number-pad"
          maxLength={8}
        />

        <CampoTexto
          etiqueta="Correo"
          icono="mail-outline"
          placeholder="ejemplo@correo.com"
          value={correo}
          onChangeText={(texto) => {
            setCorreo(texto);
            limpiarError('correo');
          }}
          error={errores.correo}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <CampoTexto
          etiqueta="Celular"
          icono="call-outline"
          placeholder="987654321"
          value={telefono}
          onChangeText={(texto) => {
            setTelefono(texto);
            limpiarError('telefono');
          }}
          error={errores.telefono}
          keyboardType="phone-pad"
          maxLength={9}
        />

        <CampoTexto
          etiqueta="Dirección"
          icono="home-outline"
          placeholder="Av. Ejemplo 123, distrito"
          value={direccion}
          onChangeText={(texto) => {
            setDireccion(texto);
            limpiarError('direccion');
          }}
          error={errores.direccion}
        />

        <CampoTexto
          etiqueta="Contraseña"
          icono="lock-closed-outline"
          placeholder="Contraseña"
          value={password}
          onChangeText={(texto) => {
            setPassword(texto);
            limpiarError('password');
          }}
          error={errores.password}
          esPassword
          autoCapitalize="none"
          autoComplete="new-password"
        />

        <CampoTexto
          etiqueta="Confirmar contraseña"
          icono="lock-closed-outline"
          placeholder="Repite la contraseña"
          value={confirmacion}
          onChangeText={(texto) => {
            setConfirmacion(texto);
            limpiarError('confirmacion');
          }}
          error={errores.confirmacion}
          esPassword
          autoCapitalize="none"
          autoComplete="new-password"
        />

        <Selector
          etiqueta="Rol"
          opciones={Object.values(ROLES).map((valor) => ({ valor, etiqueta: NOMBRE_ROL[valor] }))}
          valor={rol}
          onCambiar={setRol}
        />

        <BotonPrincipal titulo="Registrar" onPress={registrar} cargando={cargando} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORES.fondo,
  },
  contenido: {
    padding: 24,
  },
});
