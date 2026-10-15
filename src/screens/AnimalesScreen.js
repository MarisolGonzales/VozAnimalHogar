import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import BotonPrincipal from '../components/BotonPrincipal';
import EtiquetaEstado from '../components/EtiquetaEstado';
import FotoAnimal from '../components/FotoAnimal';
import MensajeError from '../components/MensajeError';
import Selector from '../components/Selector';
import { COLORES } from '../constants/colores';
import { ESPECIES } from '../constants/animales';
import { obtenerAnimales } from '../services/animalService';
import { mensajeDeError } from '../api/cliente';

const FILTROS = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'activo', etiqueta: 'Activos' },
  { valor: 'cerrado', etiqueta: 'Finalizados' },
  { valor: 'devolucion', etiqueta: 'Devolución' },
];

export default function AnimalesScreen({ navigation }) {
  const [animales, setAnimales] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState('');

  const cargarAnimales = useCallback(async () => {
    try {
      setError('');
      setAnimales(await obtenerAnimales());
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setCargando(false);
    }
  }, []);

  // Se recarga cada vez que se entra a la pantalla (por ejemplo, al volver de registrar un animal)
  useEffect(() => {
    return navigation.addListener('focus', cargarAnimales);
  }, [navigation, cargarAnimales]);

  const actualizar = async () => {
    setActualizando(true);
    await cargarAnimales();
    setActualizando(false);
  };

  const texto = busqueda.trim().toLowerCase();
  const animalesFiltrados = animales.filter(
    (animal) =>
      (filtro === 'todos' || animal.estadoCaso === filtro) &&
      (animal.nombre.toLowerCase().includes(texto) ||
        animal.adoptante?.nombre.toLowerCase().includes(texto))
  );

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
            placeholder="Buscar por nombre o adoptante"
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
        data={animalesFiltrados}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.lista}
        refreshing={actualizando}
        onRefresh={actualizar}
        renderItem={({ item }) => (
          <TarjetaAnimal
            animal={item}
            onPress={() => navigation.navigate('FichaAnimal', { id: item.id, nombre: item.nombre })}
          />
        )}
        ListEmptyComponent={
          error === '' ? (
            <Text style={styles.vacio}>
              {animales.length === 0
                ? 'Todavía no hay animales registrados.'
                : 'Ningún animal coincide con la búsqueda.'}
            </Text>
          ) : null
        }
      />

      <Pressable
        style={({ pressed }) => [styles.botonFlotante, pressed && { opacity: 0.8 }]}
        onPress={() => navigation.navigate('RegistrarAnimal')}
        accessibilityLabel="Registrar animal"
      >
        <Ionicons name="add" size={30} color={COLORES.blanco} />
      </Pressable>
    </View>
  );
}

function TarjetaAnimal({ animal, onPress }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.tarjeta, pressed && { opacity: 0.8 }]}
      onPress={onPress}
    >
      <FotoAnimal animal={animal} />
      <View style={styles.datos}>
        <Text style={styles.nombre}>{animal.nombre}</Text>
        <Text style={styles.detalle}>
          {ESPECIES[animal.especie]} · {animal.raza}
        </Text>
        <Text style={styles.detalle}>
          Adoptante: {animal.adoptante?.nombre ?? '—'}
        </Text>
      </View>
      <EtiquetaEstado estado={animal.estadoCaso} />
    </Pressable>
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
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  buscador: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORES.superficie,
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 48,
    marginBottom: 12,
  },
  inputBuscador: {
    flex: 1,
    fontSize: 16,
    color: COLORES.texto,
    marginLeft: 10,
  },
  lista: {
    paddingHorizontal: 16,
    paddingBottom: 96,
  },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORES.superficie,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    elevation: 1,
  },
  datos: {
    flex: 1,
    marginHorizontal: 12,
  },
  nombre: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COLORES.texto,
  },
  detalle: {
    fontSize: 14,
    color: COLORES.textoSuave,
    marginTop: 2,
  },
  vacio: {
    textAlign: 'center',
    color: COLORES.textoSuave,
    fontSize: 15,
    marginTop: 32,
  },
  botonFlotante: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORES.primario,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
});
