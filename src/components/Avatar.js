import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { COLORES } from '../constants/colores';
import { SERVIDOR_URL } from '../config';

// Muestra la foto del usuario o, si no tiene, las iniciales de su nombre
export default function Avatar({ usuario, tamano = 64 }) {
  const forma = { width: tamano, height: tamano, borderRadius: tamano / 2 };

  if (usuario.fotoUrl) {
    return <Image source={{ uri: SERVIDOR_URL + usuario.fotoUrl }} style={forma} />;
  }

  const iniciales = usuario.nombre
    .split(' ')
    .slice(0, 2)
    .map((palabra) => palabra[0])
    .join('')
    .toUpperCase();

  return (
    <View style={[styles.circulo, forma]}>
      <Text style={[styles.iniciales, { fontSize: tamano * 0.38 }]}>{iniciales}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circulo: {
    backgroundColor: COLORES.primarioSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iniciales: {
    color: COLORES.primario,
    fontWeight: 'bold',
  },
});
