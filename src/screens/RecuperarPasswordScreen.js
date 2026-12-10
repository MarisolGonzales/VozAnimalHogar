import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';

import CampoTexto from '../components/CampoTexto';
import BotonPrincipal from '../components/BotonPrincipal';
import MensajeError from '../components/MensajeError';
import { COLORES } from '../constants/colores';
import { restablecerPassword, solicitarCodigo } from '../services/authService';
import { mensajeDeError } from '../api/cliente';
import { esCorreoValido, validarPassword } from '../utils/validaciones';

// Paso 1: pedir el código con el correo. Paso 2: ingresar código y nueva contraseña.
export default function RecuperarPasswordScreen({ navigation }) {
  const [paso, setPaso] = useState(1);
  const [correo, setCorreo] = useState('');
  const [codigo, setCodigo] = useState('');
  const [passwordNueva, setPasswordNueva] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [errores, setErrores] = useState({});
  const [mensajeServidor, setMensajeServidor] = useState('');
  const [cargando, setCargando] = useState(false);

  const limpiarError = (campo) => {
    setErrores((actuales) => ({ ...actuales, [campo]: null }));
  };

  const enviarCodigo = async () => {
    setMensajeServidor('');

    if (correo.trim() === '') {
      setErrores({ correo: 'Ingresa tu correo.' });
      return;
    }
    if (!esCorreoValido(correo.trim())) {
      setErrores({ correo: 'El correo no tiene un formato válido.' });
      return;
    }

    setCargando(true);
    try {
      await solicitarCodigo(correo.trim());
      setErrores({});
      setPaso(2);
    } catch (error) {
      setMensajeServidor(mensajeDeError(error));
    } finally {
      setCargando(false);
    }
  };

  const validarPaso2 = () => {
    const nuevosErrores = {};

    if (!/^\d{6}$/.test(codigo)) {
      nuevosErrores.codigo = 'El código tiene 6 dígitos.';
    }

    const errorNueva =
      passwordNueva === '' ? 'Ingresa la nueva contraseña.' : validarPassword(passwordNueva);
    if (errorNueva) {
      nuevosErrores.passwordNueva = errorNueva;
    }

    if (confirmacion !== passwordNueva) {
      nuevosErrores.confirmacion = 'Las contraseñas no coinciden.';
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const restablecer = async () => {
    setMensajeServidor('');
    if (!validarPaso2()) return;

    setCargando(true);
    try {
      await restablecerPassword(correo.trim(), codigo, passwordNueva);
      Alert.alert('Contraseña restablecida', 'Ya puedes iniciar sesión con tu nueva contraseña.', [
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

        {paso === 1 ? (
          <>
            <Text style={styles.instruccion}>
              Ingresa el correo de tu cuenta y te enviaremos un código para crear una nueva
              contraseña.
            </Text>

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
              autoComplete="email"
            />

            <BotonPrincipal titulo="Enviar código" onPress={enviarCodigo} cargando={cargando} />
          </>
        ) : (
          <>
            <Text style={styles.instruccion}>
              Si {correo.trim()} está registrado, recibirás un código de 6 dígitos. Vence en 10
              minutos.
            </Text>

            <CampoTexto
              etiqueta="Código"
              icono="keypad-outline"
              placeholder="123456"
              value={codigo}
              onChangeText={(texto) => {
                setCodigo(texto);
                limpiarError('codigo');
              }}
              error={errores.codigo}
              keyboardType="number-pad"
              maxLength={6}
            />

            <CampoTexto
              etiqueta="Nueva contraseña"
              icono="key-outline"
              placeholder="Mayúscula, minúscula y número"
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

            <BotonPrincipal
              titulo="Restablecer contraseña"
              onPress={restablecer}
              cargando={cargando}
            />
          </>
        )}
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
  instruccion: {
    fontSize: 15,
    color: COLORES.textoSuave,
    lineHeight: 22,
    marginBottom: 20,
  },
});
