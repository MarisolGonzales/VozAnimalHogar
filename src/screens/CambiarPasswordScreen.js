import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import CampoTexto from '../components/CampoTexto';
import BotonPrincipal from '../components/BotonPrincipal';
import MensajeError from '../components/MensajeError';
import { COLORES } from '../constants/colores';
import { cambiarPassword } from '../services/usuarioService';
import { mensajeDeError } from '../api/cliente';
import { validarPassword } from '../utils/validaciones';

export default function CambiarPasswordScreen({ navigation }) {
  const [passwordActual, setPasswordActual] = useState('');
  const [passwordNueva, setPasswordNueva] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [errores, setErrores] = useState({});
  const [mensajeServidor, setMensajeServidor] = useState('');
  const [cargando, setCargando] = useState(false);

  const limpiarError = (campo) => {
    setErrores((actuales) => ({ ...actuales, [campo]: null }));
  };

  const validar = () => {
    const nuevosErrores = {};

    if (passwordActual === '') {
      nuevosErrores.passwordActual = 'Ingresa tu contraseña actual.';
    }

    const errorNueva =
      passwordNueva === '' ? 'Ingresa la nueva contraseña.' : validarPassword(passwordNueva);
    if (errorNueva) {
      nuevosErrores.passwordNueva = errorNueva;
    } else if (passwordNueva === passwordActual) {
      nuevosErrores.passwordNueva = 'Debe ser distinta a la actual.';
    }

    if (confirmacion !== passwordNueva) {
      nuevosErrores.confirmacion = 'Las contraseñas no coinciden.';
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const guardar = async () => {
    setMensajeServidor('');
    if (!validar()) return;

    setCargando(true);
    try {
      await cambiarPassword(passwordActual, passwordNueva);
      Alert.alert('Contraseña actualizada', 'Usa tu nueva contraseña la próxima vez que inicies sesión.', [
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
          etiqueta="Contraseña actual"
          icono="lock-closed-outline"
          placeholder="Tu contraseña actual"
          value={passwordActual}
          onChangeText={(texto) => {
            setPasswordActual(texto);
            limpiarError('passwordActual');
          }}
          error={errores.passwordActual}
          esPassword
          autoCapitalize="none"
          autoComplete="current-password"
        />

        <CampoTexto
          etiqueta="Nueva contraseña"
          icono="key-outline"
          placeholder="Nueva contraseña"
          value={passwordNueva}
          onChangeText={(texto) => {
            setPasswordNueva(texto);
            limpiarError('passwordNueva');
          }}
          error={errores.passwordNueva}
          esPassword
          autoCapitalize="none"
          autoComplete="new-password"
        />

        <CampoTexto
          etiqueta="Confirmar nueva contraseña"
          icono="key-outline"
          placeholder="Repite la nueva contraseña"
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

        <BotonPrincipal titulo="Guardar" onPress={guardar} cargando={cargando} />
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
