import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import Avatar from '../components/Avatar';
import BotonPrincipal from '../components/BotonPrincipal';
import MensajeError from '../components/MensajeError';
import Selector from '../components/Selector';
import { COLORES } from '../constants/colores';
import { NOMBRE_ROL, ROLES } from '../constants/roles';
import { cambiarEstadoUsuario, cambiarRolUsuario, obtenerUsuarios } from '../services/usuarioService';
import { mensajeDeError } from '../api/cliente';
import { useSesion } from '../context/SesionContext';

const FILTROS = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: ROLES.ADMINISTRADOR, etiqueta: 'Administradores' },
  { valor: ROLES.ADOPTANTE, etiqueta: 'Adoptantes' },
  { valor: 'desactivados', etiqueta: 'Desactivados' },
];

export default function UsuariosScreen({ navigation }) {
  const { usuario: usuarioConectado } = useSesion();
  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState('');

  const cargarUsuarios = useCallback(async () => {
    try {
      setError('');
      setUsuarios(await obtenerUsuarios());
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setCargando(false);
    }
  }, []);

  // Se recarga al entrar
  useEffect(() => {
    return navigation.addListener('focus', cargarUsuarios);
  }, [navigation, cargarUsuarios]);

  const actualizar = async () => {
    setActualizando(true);
    await cargarUsuarios();
    setActualizando(false);
  };

  // Reemplaza en la lista al usuario que acaba de cambiar
  const reemplazar = (actualizado) => {
    setUsuarios((actuales) => actuales.map((u) => (u.id === actualizado.id ? actualizado : u)));
  };

  const guardarEstado = async (usuario) => {
    try {
      reemplazar(await cambiarEstadoUsuario(usuario.id, !usuario.activo));
    } catch (e) {
      Alert.alert('No se pudo cambiar el estado', mensajeDeError(e));
    }
  };

  const confirmarEstado = (usuario) => {
    const desactivar = usuario.activo;
    Alert.alert(
      desactivar ? 'Desactivar usuario' : 'Restaurar usuario',
      desactivar
        ? `${usuario.nombre} ya no podrá iniciar sesión, pero sus datos se conservan.`
        : `${usuario.nombre} volverá a tener acceso a la aplicación.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: desactivar ? 'Desactivar' : 'Restaurar',
          style: desactivar ? 'destructive' : 'default',
          onPress: () => guardarEstado(usuario),
        },
      ]
    );
  };

  const guardarRol = async (usuario, rol) => {
    try {
      reemplazar(await cambiarRolUsuario(usuario.id, rol));
    } catch (e) {
      Alert.alert('No se pudo cambiar el rol', mensajeDeError(e));
    }
  };

  const confirmarRol = (usuario) => {
    const nuevoRol =
      usuario.rol === ROLES.ADMINISTRADOR ? ROLES.ADOPTANTE : ROLES.ADMINISTRADOR;
    Alert.alert(
      'Cambiar rol',
      `${usuario.nombre} pasará a ser ${NOMBRE_ROL[nuevoRol].toLowerCase()}.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cambiar', onPress: () => guardarRol(usuario, nuevoRol) },
      ]
    );
  };

  const texto = busqueda.trim().toLowerCase();
  const usuariosFiltrados = usuarios.filter((usuario) => {
    const coincideFiltro =
      filtro === 'todos' ||
      (filtro === 'desactivados' ? !usuario.activo : usuario.rol === filtro);

    return (
      coincideFiltro &&
      (usuario.nombre.toLowerCase().includes(texto) ||
        usuario.correo.toLowerCase().includes(texto) ||
        usuario.dni.includes(texto))
    );
  });

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color={COLORES.primario} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.filtros}>
        <View style={styles.buscador}>
          <Ionicons name="search" size={20} color={COLORES.textoSuave} />
          <TextInput
            style={styles.inputBuscador}
            placeholder="Buscar por nombre, correo o DNI"
            placeholderTextColor={COLORES.textoSuave}
            value={busqueda}
            onChangeText={setBusqueda}
          />
        </View>
        <Selector opciones={FILTROS} valor={filtro} onCambiar={setFiltro} />
        <MensajeError mensaje={error} />
        {error !== '' && (
          <BotonPrincipal titulo="Reintentar" variante="contorno" onPress={actualizar} />
        )}
      </View>

      <FlatList
        data={usuariosFiltrados}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.lista}
        refreshing={actualizando}
        onRefresh={actualizar}
        renderItem={({ item }) => (
          <TarjetaUsuario
            usuario={item}
            esMiCuenta={item.id === usuarioConectado.id}
            onCambiarRol={() => confirmarRol(item)}
            onCambiarEstado={() => confirmarEstado(item)}
          />
        )}
        ListEmptyComponent={
          error === '' ? (
            <Text style={styles.vacio}>Ningún usuario coincide con la búsqueda.</Text>
          ) : null
        }
      />

      <Pressable
        style={({ pressed }) => [styles.botonFlotante, pressed && { opacity: 0.8 }]}
        onPress={() => navigation.navigate('RegistroUsuario')}
        accessibilityLabel="Registrar usuario"
      >
        <Ionicons name="person-add" size={26} color={COLORES.blanco} />
      </Pressable>
    </View>
  );
}

function TarjetaUsuario({ usuario, esMiCuenta, onCambiarRol, onCambiarEstado }) {
  return (
    <View style={[styles.tarjeta, !usuario.activo && styles.tarjetaInactiva]}>
      <View style={styles.datos}>
        <Avatar usuario={usuario} tamano={48} />
        <View style={styles.textos}>
          <Text style={styles.nombre}>{usuario.nombre}</Text>
          <Text style={styles.detalle}>{usuario.correo}</Text>
          <Text style={styles.detalle}>DNI: {usuario.dni}</Text>
        </View>
        <View style={styles.etiquetas}>
          <Text style={styles.rol}>{NOMBRE_ROL[usuario.rol] ?? usuario.rol}</Text>
          {!usuario.activo && <Text style={styles.sinAcceso}>Sin acceso</Text>}
        </View>
      </View>

      {esMiCuenta ? (
        <Text style={styles.miCuenta}>Esta es tu cuenta</Text>
      ) : (
        <View style={styles.acciones}>
          <Pressable
            style={({ pressed }) => [styles.accion, pressed && { opacity: 0.7 }]}
            onPress={onCambiarRol}
          >
            <Ionicons name="swap-horizontal" size={18} color={COLORES.primario} />
            <Text style={styles.textoAccion}>Cambiar rol</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.accion, pressed && { opacity: 0.7 }]}
            onPress={onCambiarEstado}
          >
            <Ionicons
              name={usuario.activo ? 'lock-closed-outline' : 'refresh-outline'}
              size={18}
              color={usuario.activo ? COLORES.error : COLORES.exito}
            />
            <Text style={[styles.textoAccion, { color: usuario.activo ? COLORES.error : COLORES.exito }]}>
              {usuario.activo ? 'Desactivar' : 'Restaurar'}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORES.fondo,
  },
  centrado: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORES.fondo,
  },
  filtros: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  buscador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORES.superficie,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORES.borde,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 12,
  },
  inputBuscador: {
    flex: 1,
    fontSize: 15,
    color: COLORES.texto,
  },
  lista: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  vacio: {
    textAlign: 'center',
    color: COLORES.textoSuave,
    marginTop: 24,
  },
  tarjeta: {
    backgroundColor: COLORES.superficie,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
  },
  tarjetaInactiva: {
    opacity: 0.7,
  },
  datos: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textos: {
    flex: 1,
    marginHorizontal: 12,
  },
  nombre: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORES.texto,
  },
  detalle: {
    fontSize: 13,
    color: COLORES.textoSuave,
  },
  etiquetas: {
    alignItems: 'flex-end',
    gap: 4,
  },
  rol: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORES.primario,
    backgroundColor: COLORES.primarioSuave,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  sinAcceso: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORES.error,
    backgroundColor: COLORES.errorFondo,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  acciones: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 10,
  },
  accion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORES.borde,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  textoAccion: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORES.primario,
  },
  miCuenta: {
    fontSize: 13,
    color: COLORES.textoSuave,
    fontStyle: 'italic',
    textAlign: 'right',
    marginTop: 8,
  },
  botonFlotante: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORES.primario,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
});
