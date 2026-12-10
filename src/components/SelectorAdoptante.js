import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CampoTexto from './CampoTexto';
import { COLORES } from '../constants/colores';

const MAXIMO_RESULTADOS = 5;

// Para que "perez" también encuentre a "Pérez"
const normalizar = (texto) =>
  texto.toLowerCase().replace(/[áéíóúü]/g, (letra) => 'aeiouu'['áéíóúü'.indexOf(letra)]);

export default function SelectorAdoptante({ adoptantes, valor, onCambiar, error }) {
  const [busqueda, setBusqueda] = useState('');

  if (adoptantes === null) {
    return <ActivityIndicator color={COLORES.primario} style={styles.cargando} />;
  }

  if (adoptantes.length === 0) {
    return (
      <Text style={styles.ayuda}>
        No hay adoptantes registrados. Primero crea su cuenta en “Registrar usuario”.
      </Text>
    );
  }

  const elegido = adoptantes.find((adoptante) => adoptante.id === valor);

  if (elegido) {
    return (
      <View style={styles.contenedor}>
        <Text style={styles.etiqueta}>Adoptante</Text>
        <View style={[styles.fila, styles.elegido]}>
          <Ionicons name="checkmark-circle" size={22} color={COLORES.primario} />
          <DatosAdoptante adoptante={elegido} />
          <Pressable onPress={() => onCambiar(null)} hitSlop={10}>
            <Text style={styles.cambiar}>Cambiar</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const texto = normalizar(busqueda.trim());
  const resultados = adoptantes.filter(
    (adoptante) =>
      normalizar(adoptante.nombre).includes(texto) ||
      adoptante.correo.includes(texto) ||
      adoptante.dni.includes(texto)
  );

  return (
    <View>
      <CampoTexto
        etiqueta="Adoptante"
        icono="search-outline"
        placeholder="Buscar por nombre, DNI o correo"
        value={busqueda}
        onChangeText={setBusqueda}
        error={error}
        autoCorrect={false}
      />

      {texto === '' ? (
        <Text style={styles.ayuda}>Escribe para buscar entre {adoptantes.length} adoptantes.</Text>
      ) : resultados.length === 0 ? (
        <Text style={styles.ayuda}>Ningún adoptante coincide con la búsqueda.</Text>
      ) : (
        <View style={styles.lista}>
          {resultados.slice(0, MAXIMO_RESULTADOS).map((adoptante) => (
            <Pressable
              key={adoptante.id}
              style={({ pressed }) => [styles.fila, pressed && { opacity: 0.7 }]}
              onPress={() => onCambiar(adoptante.id)}
            >
              <Ionicons name="person-outline" size={20} color={COLORES.textoSuave} />
              <DatosAdoptante adoptante={adoptante} />
            </Pressable>
          ))}
          {resultados.length > MAXIMO_RESULTADOS && (
            <Text style={[styles.ayuda, styles.mas]}>
              Hay {resultados.length - MAXIMO_RESULTADOS} más. Escribe más para afinar la búsqueda.
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

function DatosAdoptante({ adoptante }) {
  return (
    <View style={styles.textos}>
      <Text style={styles.nombre}>{adoptante.nombre}</Text>
      <Text style={styles.ayuda}>
        DNI {adoptante.dni} · {adoptante.correo}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    marginBottom: 16,
  },
  cargando: {
    marginVertical: 12,
  },
  etiqueta: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORES.texto,
    marginBottom: 6,
  },
  lista: {
    backgroundColor: COLORES.superficie,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORES.borde,
    marginTop: -8,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  elegido: {
    backgroundColor: COLORES.primarioSuave,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORES.primario,
  },
  textos: {
    flex: 1,
    marginHorizontal: 12,
  },
  nombre: {
    fontSize: 16,
    color: COLORES.texto,
  },
  ayuda: {
    fontSize: 13,
    color: COLORES.textoSuave,
  },
  mas: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  cambiar: {
    color: COLORES.primario,
    fontWeight: 'bold',
    fontSize: 15,
  },
});
