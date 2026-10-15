import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import Avatar from '../components/Avatar';
import BotonPrincipal from '../components/BotonPrincipal';
import FilaDato from '../components/FilaDato';
import { COLORES } from '../constants/colores';
import { NOMBRE_ROL } from '../constants/roles';
import { subirFotoPerfil } from '../services/usuarioService';
import { guardarPreferencias, obtenerPreferencias } from '../services/preferenciasService';
import { mensajeDeError } from '../api/cliente';
import { useSesion } from '../context/SesionContext';
import { pedirFoto } from '../utils/fotos';

export default function PerfilScreen({ navigation }) {
  const { usuario, cerrarSesion, actualizarUsuario } = useSesion();
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [preferencias, setPreferencias] = useState(null);

  useEffect(() => {
    const cargarPreferencias = async () => {
      try {
        setPreferencias(await obtenerPreferencias());
      } catch (error) {
        console.log('Error al leer las preferencias:', error);
      }
    };
    cargarPreferencias();
  }, []);

  const cambiarPreferencia = async (clave, valor) => {
    const nuevas = { ...preferencias, [clave]: valor };
    setPreferencias(nuevas);
    try {
      await guardarPreferencias(nuevas);
    } catch (error) {
      console.log('Error al guardar las preferencias:', error);
    }
  };

  const subirFoto = async (foto) => {
    setSubiendoFoto(true);
    try {
      const actualizado = await subirFotoPerfil(foto.base64);
      await actualizarUsuario(actualizado);
    } catch (error) {
      Alert.alert('No se pudo subir la foto', mensajeDeError(error));
    } finally {
      setSubiendoFoto(false);
    }
  };

  const cambiarFoto = () => pedirFoto('Foto de perfil', subirFoto);

  const confirmarCierre = () => {
    Alert.alert('Cerrar sesión', '¿Seguro que quieres salir?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: cerrarSesion },
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.contenido}>
        <View style={styles.cabecera}>
          <Pressable onPress={cambiarFoto} disabled={subiendoFoto} accessibilityLabel="Cambiar foto">
            <Avatar usuario={usuario} tamano={112} />
            <View style={styles.iconoCamara}>
              <Ionicons name="camera" size={18} color={COLORES.blanco} />
            </View>
            {subiendoFoto && (
              <View style={styles.cargandoFoto}>
                <ActivityIndicator color={COLORES.blanco} />
              </View>
            )}
          </Pressable>
          <Text style={styles.nombre}>{usuario.nombre}</Text>
          <Text style={styles.rol}>{NOMBRE_ROL[usuario.rol] ?? usuario.rol}</Text>
        </View>

        <Text style={styles.tituloSeccion}>Datos personales</Text>
        <View style={styles.tarjeta}>
          <FilaDato icono="card-outline" etiqueta="DNI" valor={usuario.dni} />
          <FilaDato icono="mail-outline" etiqueta="Correo" valor={usuario.correo} />
          <FilaDato icono="call-outline" etiqueta="Celular" valor={usuario.telefono} />
          <FilaDato icono="home-outline" etiqueta="Dirección" valor={usuario.direccion} />
        </View>
        <BotonPrincipal titulo="Editar perfil" onPress={() => navigation.navigate('EditarPerfil')} />

        <Text style={styles.tituloSeccion}>Preferencias</Text>
        {preferencias && (
          <View style={styles.tarjeta}>
            <FilaPreferencia
              titulo="Recordatorios de seguimiento"
              descripcion="Avisos de visitas próximas y vencidas"
              valor={preferencias.recordatorios}
              onCambiar={(valor) => cambiarPreferencia('recordatorios', valor)}
            />
            <FilaPreferencia
              titulo="Ubicación por defecto"
              descripcion="Adjuntar el GPS al registrar un seguimiento"
              valor={preferencias.ubicacionPorDefecto}
              onCambiar={(valor) => cambiarPreferencia('ubicacionPorDefecto', valor)}
            />
          </View>
        )}

        <View style={styles.botones}>
          <BotonPrincipal
            titulo="Cambiar contraseña"
            variante="contorno"
            onPress={() => navigation.navigate('CambiarPassword')}
          />
          <BotonPrincipal titulo="Cerrar sesión" variante="contorno" onPress={confirmarCierre} />
        </View>
      </ScrollView>
    </View>
  );
}

function FilaPreferencia({ titulo, descripcion, valor, onCambiar }) {
  return (
    <View style={styles.fila}>
      <View style={styles.filaTextos}>
        <Text style={styles.valor}>{titulo}</Text>
        <Text style={styles.etiqueta}>{descripcion}</Text>
      </View>
      <Switch
        value={valor}
        onValueChange={onCambiar}
        trackColor={{ false: COLORES.borde, true: COLORES.primario }}
        thumbColor={COLORES.blanco}
      />
    </View>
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
  cabecera: {
    alignItems: 'center',
    marginBottom: 8,
  },
  iconoCamara: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: COLORES.primario,
    borderRadius: 16,
    padding: 6,
    borderWidth: 2,
    borderColor: COLORES.fondo,
  },
  cargandoFoto: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 56,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nombre: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORES.texto,
    marginTop: 12,
    textAlign: 'center',
  },
  rol: {
    fontSize: 15,
    color: COLORES.primario,
    fontWeight: '600',
    marginTop: 2,
  },
  tituloSeccion: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORES.texto,
    marginTop: 24,
    marginBottom: 10,
  },
  tarjeta: {
    backgroundColor: COLORES.superficie,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 12,
    elevation: 2,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  filaTextos: {
    flex: 1,
    marginRight: 8,
  },
  etiqueta: {
    fontSize: 13,
    color: COLORES.textoSuave,
  },
  valor: {
    fontSize: 16,
    color: COLORES.texto,
  },
  botones: {
    gap: 12,
    marginTop: 12,
  },
});
