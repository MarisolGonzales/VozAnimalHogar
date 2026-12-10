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
import BotonPdf from '../components/BotonPdf';
import BotonPrincipal from '../components/BotonPrincipal';
import DatosAnimal from '../components/DatosAnimal';
import EtiquetaEstado from '../components/EtiquetaEstado';
import FilaDato from '../components/FilaDato';
import FotoAnimal from '../components/FotoAnimal';
import MensajeError from '../components/MensajeError';
import { COLORES } from '../constants/colores';
import { ESTADOS_CASO } from '../constants/animales';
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
import { useSesion } from '../context/SesionContext';
import { htmlFicha, nombreArchivoFicha } from '../utils/fichaPdf';
import { formatearFecha, formatearHora } from '../utils/fechas';
import { pedirFoto } from '../utils/fotos';

export default function FichaAnimalScreen({ route, navigation }) {
  const { id } = route.params;
  const { usuario } = useSesion();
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

  // Android muestra como máximo tres botones en un aviso
  const abrirOpciones = (seguimiento) => {
    const opciones = [];
    if (!seguimiento.realizado) {
      opciones.push({
        text: 'Reprogramar',
        onPress: () =>
          navigation.navigate('ProgramarSeguimiento', {
            animalId: id,
            nombre: animal.nombre,
            seguimiento,
          }),
      });
    }
    opciones.push({
      text: 'Eliminar',
      style: 'destructive',
      onPress: () => confirmarEliminarSeguimiento(seguimiento),
    });

    Alert.alert(
      `Seguimiento del ${formatearFecha(seguimiento.fecha)}`,
      TIPOS_SEGUIMIENTO[seguimiento.tipo],
      [...opciones, { text: 'Cancelar', style: 'cancel' }]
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
        <DatosAnimal animal={animal} />
      </View>

      <View style={styles.botonesFila}>
        <View style={styles.mitad}>
          <BotonPrincipal
            titulo="Editar datos"
            variante="contorno"
            onPress={() => navigation.navigate('EditarAnimal', { id })}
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
          seguimientos.map((seguimiento, indice) => (
            <View
              key={seguimiento.id}
              style={[styles.seguimiento, indice > 0 && styles.separador]}
            >
              <Pressable
                onPress={() => marcar(seguimiento)}
                hitSlop={10}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: seguimiento.realizado }}
                accessibilityLabel="Marcar como realizado"
              >
                <Ionicons
                  name={seguimiento.realizado ? 'checkmark-circle' : 'ellipse-outline'}
                  size={30}
                  color={seguimiento.realizado ? COLORES.exito : COLORES.textoSuave}
                />
              </Pressable>

              <View style={styles.seguimientoTextos}>
                <Text style={styles.seguimientoFecha}>
                  {formatearFecha(seguimiento.fecha)} · {formatearHora(seguimiento.hora)}
                </Text>
                <View style={styles.seguimientoDetalle}>
                  <Ionicons
                    name={seguimiento.tipo === 'llamada' ? 'call-outline' : 'home-outline'}
                    size={14}
                    color={COLORES.textoSuave}
                  />
                  <Text style={styles.seguimientoTipo}>{TIPOS_SEGUIMIENTO[seguimiento.tipo]}</Text>
                  <EtiquetaEstado estado={seguimiento.estado} estados={ESTADOS_SEGUIMIENTO} />
                </View>
              </View>

              <Pressable
                onPress={() => abrirOpciones(seguimiento)}
                hitSlop={10}
                accessibilityLabel="Más opciones del seguimiento"
              >
                <Ionicons name="ellipsis-vertical" size={20} color={COLORES.textoSuave} />
              </Pressable>
            </View>
          ))
        )}
      </View>
      {seguimientos.length > 0 && (
        <Text style={styles.ayuda}>Toca el círculo cuando el seguimiento se haya realizado.</Text>
      )}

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
        <BotonPdf
          titulo="Descargar ficha en PDF"
          variante="contorno"
          crearHtml={() => htmlFicha(animal, seguimientos, usuario.nombre)}
          nombreArchivo={nombreArchivoFicha(animal)}
        />
      </View>

      <View style={styles.boton}>
        <BotonPrincipal titulo="Eliminar animal" variante="peligro" onPress={confirmarEliminar} />
      </View>
    </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  separador: {
    borderTopWidth: 1,
    borderTopColor: COLORES.borde,
  },
  seguimientoTextos: {
    flex: 1,
    marginHorizontal: 12,
  },
  seguimientoFecha: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORES.texto,
  },
  seguimientoDetalle: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  seguimientoTipo: {
    fontSize: 13,
    color: COLORES.textoSuave,
  },
  ayuda: {
    fontSize: 13,
    color: COLORES.textoSuave,
    marginTop: 8,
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
