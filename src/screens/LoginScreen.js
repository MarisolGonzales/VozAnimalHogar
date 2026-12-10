import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import CampoTexto from '../components/CampoTexto';
import BotonPrincipal from '../components/BotonPrincipal';
import MensajeError from '../components/MensajeError';
import { COLORES } from '../constants/colores';
import { login } from '../services/authService';
import { guardarSesion } from '../services/sesionService';
import { mensajeDeError } from '../api/cliente';
import { esCorreoValido } from '../utils/validaciones';
import { useSesion } from '../context/SesionContext';

//Inicio de sesión
export default function LoginScreen({ navigation }) {
  const { abrirSesion } = useSesion();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [errores, setErrores] = useState({});
  const [mensajeServidor, setMensajeServidor] = useState('');
  const [cargando, setCargando] = useState(false);

  //Revisa los campos antes de llamar a la API
  const validar = () => {
    const nuevosErrores = {};

    if (correo.trim() === '') {
      nuevosErrores.correo = 'Ingresa tu correo.';
    } else if (!esCorreoValido(correo.trim())) {
      nuevosErrores.correo = 'El correo no tiene un formato válido.';
    }

    if (password === '') {
      nuevosErrores.password = 'Ingresa tu contraseña.';
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const iniciarSesion = async () => {
    setMensajeServidor('');
    if (!validar()) return;

    setCargando(true);
    try {
      const sesion = await login(correo.trim(), password);
      await guardarSesion(sesion);
      abrirSesion(sesion);
    } catch (error) {
      setMensajeServidor(mensajeDeError(error));
      setCargando(false);
    }
  };


  const cambiarCorreo = (texto) => {
    setCorreo(texto);
    setErrores((actuales) => ({ ...actuales, correo: null }));
  };

  const cambiarPassword = (texto) => {
    setPassword(texto);
    setErrores((actuales) => ({ ...actuales, password: null }));
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.contenido}
        keyboardShouldPersistTaps="handled"
      >
        {/* Encabezado con logotipo */}
        <View style={styles.encabezado}>
          <View style={styles.logo}>
            <Ionicons name="paw" size={48} color={COLORES.primario} />
          </View>
          <Text style={styles.titulo}>VOZ ANIMAL HOGAR</Text>
          <Text style={styles.subtitulo}>Seguimiento responsable después de la adopción</Text>
        </View>

        {/* Formulario */}
        <View style={styles.tarjeta}>
          <Text style={styles.tituloTarjeta}>Iniciar sesión</Text>

          <MensajeError mensaje={mensajeServidor} />

          <CampoTexto
            etiqueta="Correo"
            icono="mail-outline"
            placeholder="ejemplo@correo.com"
            value={correo}
            onChangeText={cambiarCorreo}
            error={errores.correo}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            returnKeyType="next"
          />

          <CampoTexto
            etiqueta="Contraseña"
            icono="lock-closed-outline"
            placeholder="Tu contraseña"
            value={password}
            onChangeText={cambiarPassword}
            error={errores.password}
            esPassword
            autoCapitalize="none"
            autoComplete="password"
            returnKeyType="done"
            onSubmitEditing={iniciarSesion}
          />

          <Pressable onPress={() => navigation.navigate('RecuperarPassword')} hitSlop={8} style={styles.enlace}>
            <Text style={styles.textoEnlace}>¿Olvidaste tu contraseña?</Text>
          </Pressable>

          <BotonPrincipal titulo="Ingresar" onPress={iniciarSesion} cargando={cargando} />
        </View>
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
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  encabezado: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORES.primarioSuave,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORES.texto,
    letterSpacing: 1,
  },
  subtitulo: {
    fontSize: 15,
    color: COLORES.textoSuave,
    textAlign: 'center',
    marginTop: 6,
  },
  tarjeta: {
    backgroundColor: COLORES.superficie,
    borderRadius: 16,
    padding: 20,
    elevation: 2,
  },
  tituloTarjeta: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORES.texto,
    marginBottom: 16,
  },
  enlace: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  textoEnlace: {
    color: COLORES.primario,
    fontSize: 14,
    fontWeight: '600',
  },
});
