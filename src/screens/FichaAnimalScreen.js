import { useEffect, useState } from 'react';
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
import { ESPECIES, SEXOS } from '../constants/animales';
import { ESTADOS_SEGUIMIENTO, TIPOS_SEGUIMIENTO } from '../constants/seguimientos';
import { obtenerAnimal, subirFotoAnimal } from '../services/animalService';
import { obtenerSeguimientos } from '../services/seguimientoService';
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

  useEffect(() => {
    const cargarAnimal = async () => {
      try {
        setAnimal(await obtenerAnimal(id));
      } catch (e) {
        setError(mensajeDeError(e));
      }
    };
    cargarAnimal();
  }, [id]);

  // Se recarga al volver de programar un seguimiento
  useEffect(() => {
    const cargarSeguimientos = async () => {
      try {
        setSeguimientos(await obtenerSeguimientos(id));
      } catch (e) {
        setError(mensajeDeError(e));
      }
    };
    return navigation.addListener('focus', cargarSeguimientos);
  }, [navigation, id]);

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

      {animal.estadoCaso === 'activo' && (
        <>
          <Text style={styles.tituloSeccion}>Seguimientos</Text>
          <View style={styles.tarjeta}>
            {seguimientos.length === 0 ? (
              <Text style={styles.vacio}>Aún no tiene seguimientos programados.</Text>
            ) : (
              seguimientos.map((seguimiento) => (
                <View key={seguimiento.id} style={styles.seguimiento}>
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
              ))
            )}
          </View>
          <View style={styles.boton}>
            <BotonPrincipal
              titulo="Programar seguimiento"
              onPress={() =>
                navigation.navigate('ProgramarSeguimiento', { animalId: id, nombre: animal.nombre })
              }
            />
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centrado: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingVertical: 10,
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
  boton: {
    marginTop: 16,
  },
});
