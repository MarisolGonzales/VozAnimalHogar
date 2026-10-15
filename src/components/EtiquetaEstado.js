import { StyleSheet, Text, View } from 'react-native';
import { ESTADOS_CASO } from '../constants/animales';

// "estados" indica qué lista de estados usar (del caso o del seguimiento)
export default function EtiquetaEstado({ estado, estados = ESTADOS_CASO }) {
  const datos = estados[estado] ?? Object.values(estados)[0];

  return (
    <View style={[styles.etiqueta, { backgroundColor: datos.fondo }]}>
      <Text style={[styles.texto, { color: datos.texto }]}>{datos.nombre}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  etiqueta: {
    alignSelf: 'flex-start',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  texto: {
    fontSize: 13,
    fontWeight: '600',
  },
});
