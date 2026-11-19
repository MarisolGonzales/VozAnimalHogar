import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import AvisoCaso from '../components/AvisoCaso';
import BotonPrincipal from '../components/BotonPrincipal';
import EtiquetaEstado from '../components/EtiquetaEstado';
import FilaDato from '../components/FilaDato';
import FotoAnimal from '../components/FotoAnimal';
import MensajeError from '../components/MensajeError';
import { COLORES } from '../constants/colores';
import { ESPECIES, ESTADOS_CASO, SEXOS } from '../constants/animales';
import { ESTADOS_SEGUIMIENTO, TIPOS_SEGUIMIENTO } from '../constants/seguimientos';
import {
  cambiarEstadoCaso,
  eliminarAnimal,
  obtenerAnimal,
  subirFotoAnimal,
} from '../services/animalService';
import {
  eliminarSeguimiento,
  marcarSeguimiento,
  obtenerSeguimientos,
} from '../services/seguimientoService';
import { mensajeDeError } from '../api/cliente';
import { formatearFecha, formatearHora } from '../utils/fechas';
import { textoEdad } from '../utils/animales';
import { pedirFoto } from '../utils/fotos';

export default function FichaAnimalScreen({ route, navigation }) {
  const { id } = route.params;
  const [animal, setAnimal] = useState(null);
  const [seguimientos, setSeguimientos] = useState([]);
  const [error, setError] = useState('');
  const [subiendoFoto, setSubiendoFoto] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError('');
      const [datosAnimal, lista] = await Promise.all([
        obtenerAnimal(id),
        obtenerSeguimientos(id),
      ]);
      setAnimal(datosAnimal);
      setSeguimientos(lista);
      navigation.setOptions({ title: datosAnimal.nombre });
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }, [id, navigation]);

  // Se recarga al entrar y al volver de editar los datos o de programar un seguimiento
  useEffect(() => {
    return navigation.addListener('focus', cargar);
  }, [navigation, cargar]);

  const subirFoto = async (foto) => {
    setSubiendoFoto(true);
    try {
      setAnimal(await subirFotoAnimal(id, foto.base64));
    } catch (e) {
      Alert.alert('No se pudo subir la foto', mensajeDeError(e));
    } finally {
      setSubiendoFoto(false);
    }
  };

  const guardarEstadoCaso = async (estadoCaso) => {
    try {
      setAnimal(await cambiarEstadoCaso(id, estadoCaso));
    } catch (e) {
      Alert.alert('No se pudo cambiar el estado', mensajeDeError(e));
    }
  };

  // Se quita de la lista el estado que ya tiene, así el aviso no pasa de tres botones
  const elegirEstadoCaso = () => {
    const opciones = Object.entries(ESTADOS_CASO)
      .filter(([valor]) => valor !== animal.estadoCaso)
      .map(([valor, datos]) => ({ text: datos.nombre, onPress: () => guardarEstadoCaso(valor) }));

    Alert.alert(
      'Estado del caso',
      `Ahora el caso de ${animal.nombre} está como "${ESTADOS_CASO[animal.estadoCaso].nombre}".`,
      [...opciones, { text: 'Cancelar', style: 'cancel' }]
    );
  };

  const borrarAnimal = async () => {
    try {
      await eliminarAnimal(id);
      navigation.goBack();
    } catch (e) {
      Alert.alert('No se pudo eliminar', mensajeDeError(e));
    }
  };

  const confirmarEliminar = () => {
    Alert.alert(
      'Eliminar animal',
      `Se eliminarán ${animal.nombre} y sus seguimientos. Esto no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: borrarAnimal },
      ]
    );
  };

  const marcar = async (seguimiento) => {
    try {
      const actualizado = await marcarSeguimiento(id, seguimiento.id, !seguimiento.realizado);
      setSeguimientos((actuales) =>
        actuales.map((s) => (s.id === actualizado.id ? actualizado : s))
      );
    } catch (e) {
      Alert.alert('No se pudo actualizar el seguimiento', mensajeDeError(e));
    }
  };

  const borrarSeguimiento = async (seguimiento) => {
    try {
      await eliminarSeguimiento(id, seguimiento.id);
      setSeguimientos((actuales) => actuales.filter((s) => s.id !== seguimiento.id));
    } catch (e) {
      Alert.alert('No se pudo eliminar el seguimiento', mensajeDeError(e));
    }
  };

  const confirmarEliminarSeguimiento = (seguimiento) => {
    Alert.alert(
      'Eliminar seguimiento',
      `Se eliminará el seguimiento del ${formatearFecha(seguimiento.fecha)}.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => borrarSeguimiento(seguimiento) },
      ]
    );
  };

  if (error !== '') {
    return (
      <View style={styles.contenido}>
        <MensajeError mensaje={error} />
      </View>
    );
  }

  if (!animal) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color={COLORES.primario} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <View style={styles.cabecera}>
        <Pressable
          onPress={() => pedirFoto(`Foto de ${animal.nombre}`, subirFoto)}
          disabled={subiendoFoto}
          accessibilityLabel="Cambiar foto del animal"
        >
          <FotoAnimal animal={animal} tamano={120} />
          <View style={styles.iconoCamara}>
            <Ionicons name="camera" size={18} color={COLORES.blanco} />
          </View>
          {subiendoFoto && (
            <View style={styles.cargandoFoto}>
              <ActivityIndicator color={COLORES.blanco} />
            </View>
          )}
        </Pressable>
        <Text style={styles.nombre}>{animal.nombre}</Text>
        <EtiquetaEstado estado={animal.estadoCaso} />
      </View>

      <AvisoCaso animal={animal} />

      <Text style={styles.tituloSeccion}>Datos del animal</Text>
      <View style={styles.tarjeta}>
        <FilaDato icono="paw-outline" etiqueta="Especie y raza" valor={`${ESPECIES[animal.especie]} · ${animal.raza}`} />
        <FilaDato icono="calendar-outline" etiqueta="Edad" valor={textoEdad(animal.edad)} />
        <FilaDato icono="male-female-outline" etiqueta="Sexo" valor={SEXOS[animal.sexo]} />
        <FilaDato icono="medkit-outline" etiqueta="Estado de salud" valor={animal.estadoSalud} />
        <FilaDato
          icono="home-outline"
          etiqueta="Fecha de adopción"
          valor={formatearFecha(animal.fechaAdopcion)}
        />
      </View>

      <View style={styles.botonesFila}>
        <View style={styles.mitad}>
          <BotonPrincipal
            titulo="Editar datos"
            variante="contorno"
            onPress={() => navigation.navigate('EditarAnimal', { animal })}
          />
        </View>
        <View style={styles.mitad}>
          <BotonPrincipal titulo="Estado del caso" variante="contorno" onPress={elegirEstadoCaso} />
        </View>
      </View>

      {animal.adoptante && (
        <>
          <Text style={styles.tituloSeccion}>Adoptante</Text>
          <View style={styles.tarjeta}>
            <FilaDato icono="person-outline" etiqueta="Nombre" valor={animal.adoptante.nombre} />
            <FilaDato icono="card-outline" etiqueta="DNI" valor={animal.adoptante.dni} />
            <FilaDato icono="mail-outline" etiqueta="Correo" valor={animal.adoptante.correo} />
            <FilaDato icono="call-outline" etiqueta="Celular" valor={animal.adoptante.telefono} />
            <FilaDato icono="location-outline" etiqueta="Dirección" valor={animal.adoptante.direccion} />
          </View>
        </>
      )}

      <Text style={styles.tituloSeccion}>Seguimientos</Text>
      <View style={styles.tarjeta}>
        {seguimientos.length === 0 ? (
          <Text style={styles.vacio}>Aún no tiene seguimientos programados.</Text>
        ) : (
          seguimientos.map((seguimiento) => (
            <View key={seguimiento.id} style={styles.seguimiento}>
              <View style={styles.seguimientoDatos}>
                <Ionicons
                  name={seguimiento.tipo === 'llamada' ? 'call-outline' : 'home-outline'}
                  size={20}
                  color={COLORES.textoSuave}
                />
                <View style={styles.seguimientoTextos}>
                  <Text style={styles.seguimientoFecha}>
                    {formatearFecha(seguimiento.fecha)} · {formatearHora(seguimiento.hora)}
                  </Text>
                  <Text style={styles.seguimientoTipo}>{TIPOS_SEGUIMIENTO[seguimiento.tipo]}</Text>
                </View>
                <EtiquetaEstado estado={seguimiento.estado} estados={ESTADOS_SEGUIMIENTO} />
              </View>

              <View style={styles.acciones}>
                <Accion
                  icono={seguimiento.realizado ? 'arrow-undo-outline' : 'checkmark-circle-outline'}
                  texto={seguimiento.realizado ? 'Pendiente' : 'Realizado'}
                  color={seguimiento.realizado ? COLORES.textoSuave : COLORES.exito}
                  onPress={() => marcar(seguimiento)}
                />
                {!seguimiento.realizado && (
                  <Accion
                    icono="calendar-outline"
                    texto="Reprogramar"
                    color={COLORES.primario}
                    onPress={() =>
                      navigation.navigate('ProgramarSeguimiento', {
                        animalId: id,
                        nombre: animal.nombre,
                        seguimiento,
                      })
                    }
                  />
                )}
                <Accion
                  icono="trash-outline"
                  texto="Eliminar"
                  color={COLORES.error}
                  onPress={() => confirmarEliminarSeguimiento(seguimiento)}
                />
              </View>
            </View>
          ))
        )}
      </View>

      {animal.estadoCaso === 'activo' && (
        <View style={styles.boton}>
          <BotonPrincipal
            titulo="Programar seguimiento"
            onPress={() =>
              navigation.navigate('ProgramarSeguimiento', { animalId: id, nombre: animal.nombre })
            }
          />
        </View>
      )}

      <View style={styles.boton}>
        <BotonPrincipal titulo="Eliminar animal" variante="peligro" onPress={confirmarEliminar} />
      </View>
    </ScrollView>
  );
}

// Botón pequeño de las acciones de un seguimiento
function Accion({ icono, texto, color, onPress }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.accion, pressed && { opacity: 0.7 }]}
      onPress={onPress}
    >
      <Ionicons name={icono} size={18} color={color} />
      <Text style={[styles.textoAccion, { color }]}>{texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  centrado: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORES.fondo,
  },
  contenido: {
    padding: 24,
  },
  cabecera: {
    alignItems: 'center',
    gap: 8,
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
    borderRadius: 60,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nombre: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORES.texto,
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
    elevation: 2,
  },
  vacio: {
    fontSize: 15,
    color: COLORES.textoSuave,
    paddingVertical: 12,
  },
  seguimiento: {
    paddingVertical: 10,
  },
  seguimientoDatos: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seguimientoTextos: {
    flex: 1,
    marginHorizontal: 12,
  },
  seguimientoFecha: {
    fontSize: 16,
    color: COLORES.texto,
  },
  seguimientoTipo: {
    fontSize: 13,
    color: COLORES.textoSuave,
  },
  acciones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 8,
  },
  accion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORES.borde,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  textoAccion: {
    fontSize: 13,
    fontWeight: '600',
  },
  botonesFila: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  mitad: {
    flex: 1,
  },
  boton: {
    marginTop: 16,
  },
});
