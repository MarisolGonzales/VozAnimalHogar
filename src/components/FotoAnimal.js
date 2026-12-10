import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORES } from '../constants/colores';
import { SERVIDOR_URL } from '../config';

// Muestra la foto del animal o, si no tiene, un ícono de perro o gato.
// "uri" permite mostrar una foto recién tomada que aún no se ha subido.
export default function FotoAnimal({ animal, uri, tamano = 52, redondeada = true }) {
  const forma = {
    width: tamano,
    height: tamano,
    borderRadius: redondeada ? tamano / 2 : 0,
  };
  const fuente = uri ?? (animal?.fotoUrl ? SERVIDOR_URL + animal.fotoUrl : null);

  if (fuente) {
    return <Image source={{ uri: fuente }} style={forma} />;
  }

  return (
    <View style={[styles.fondo, forma]}>
      <MaterialCommunityIcons
        name={animal?.especie === 'gato' ? 'cat' : 'dog'}
        size={tamano * 0.55}
        color={COLORES.primario}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: {
    backgroundColor: COLORES.primarioSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
