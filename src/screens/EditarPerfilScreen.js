import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';

import CampoTexto from '../components/CampoTexto';
import BotonPrincipal from '../components/BotonPrincipal';
import MensajeError from '../components/MensajeError';
import { COLORES } from '../constants/colores';
import { actualizarPerfil } from '../services/usuarioService';
import { mensajeDeError } from '../api/cliente';
import { esCelularValido } from '../utils/validaciones';
import { useSesion } from '../context/SesionContext';

export default function EditarPerfilScreen({ navigation }) {
  const { usuario, actualizarUsuario } = useSesion();
  const [nombre, setNombre] = useState(usuario.nombre);
  const [telefono, setTelefono] = useState(usuario.telefono ?? '');
  const [direccion, setDireccion] = useState(usuario.direccion ?? '');
  const [errores, setErrores] = useState({});
  const [mensajeServidor, setMensajeServidor] = useState('');
  const [cargando, setCargando] = useState(false);

  const limpiarError = (campo) => {
    setErrores((actuales) => ({ ...actuales, [campo]: null }));
  };

  const validar = () => {
    const nuevosErrores = {};

    if (nombre.trim() === '') {
      nuevosErrores.nombre = 'Ingresa tu nombre.';
    }
    if (!esCelularValido(telefono.trim())) {
      nuevosErrores.telefono = 'Debe tener 9 dígitos y empezar con 9.';
    }
    if (direccion.trim() === '') {
      nuevosErrores.direccion = 'Ingresa tu dirección.';
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const guardar = async () => {
    setMensajeServidor('');
    if (!validar()) return;

    setCargando(true);
    try {
      const actualizado = await actualizarPerfil({
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        direccion: direccion.trim(),
      });
      await actualizarUsuario(actualizado);
      Alert.alert('Perfil actualizado', 'Tus datos se guardaron correctamente.', [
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

        <Text style={styles.nota}>
          El correo y el DNI no se pueden cambiar. Si hay un error, comunícate con el albergue.
        </Text>

        <BotonPrincipal titulo="Guardar cambios" onPress={guardar} cargando={cargando} />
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
  nota: {
    fontSize: 13,
    color: COLORES.textoSuave,
    marginBottom: 20,
  },
});
