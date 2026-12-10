import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import MensajeError from '../components/MensajeError';
import Saludo from '../components/Saludo';
import TarjetaMascota from '../components/TarjetaMascota';
import { COLORES } from '../constants/colores';
import { useSesion } from '../context/SesionContext';
import { obtenerAnimales, subirFotoAnimal } from '../services/animalService';
import { mensajeDeError } from '../api/cliente';
import { pedirFoto } from '../utils/fotos';

// El adoptante solo ve los animales que adoptó (el servidor ya filtra la lista)
export default function InicioAdoptanteScreen({ navigation }) {
  const { usuario } = useSesion();
  const { top } = useSafeAreaInsets();
  const [mascotas, setMascotas] = useState(null);
  const [error, setError] = useState('');
  const [subiendoId, setSubiendoId] = useState(null);

  // Se recarga al volver a esta pestaña, por si el albergue actualizó algo
  useEffect(() => {
    const cargarMascotas = async () => {
      try {
        setError('');
        setMascotas(await obtenerAnimales());
      } catch (e) {
        setError(mensajeDeError(e));
      }
    };
    return navigation.addListener('focus', cargarMascotas);
  }, [navigation]);

  const cambiarFoto = (animal) => {
    pedirFoto(`Foto de ${animal.nombre}`, async (foto) => {
      setSubiendoId(animal.id);
      try {
        const actualizado = await subirFotoAnimal(animal.id, foto.base64);
        setMascotas((actuales) => actuales.map((m) => (m.id === actualizado.id ? actualizado : m)));
      } catch (e) {
        Alert.alert('No se pudo subir la foto', mensajeDeError(e));
      } finally {
        setSubiendoId(null);
      }
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.contenido, { paddingTop: top + 24 }]}>
      <Saludo usuario={usuario} onPressAvatar={() => navigation.navigate('Perfil')} />

      <Text style={styles.titulo}>{mascotas?.length > 1 ? 'Tus mascotas' : 'Tu mascota'}</Text>

      <MensajeError mensaje={error} />

      {mascotas === null && error === '' && (
        <ActivityIndicator size="large" color={COLORES.primario} />
      )}

      {mascotas?.length === 0 && (
        <Text style={styles.vacio}>
          Aún no tienes mascotas registradas. Si adoptaste en Voz Animal Perú, comunícate con el
          albergue.
        </Text>
      )}

      {mascotas?.map((animal) => (
        <TarjetaMascota
          key={animal.id}
          animal={animal}
          onCambiarFoto={() => cambiarFoto(animal)}
          subiendoFoto={subiendoId === animal.id}
        />
      ))}
    </ScrollView>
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
  titulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORES.texto,
    marginTop: 28,
    marginBottom: 12,
  },
  vacio: {
    fontSize: 15,
    color: COLORES.textoSuave,
    lineHeight: 22,
  },
});
