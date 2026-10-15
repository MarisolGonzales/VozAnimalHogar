import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORES } from '../constants/colores';

export default function FilaDato({ icono, etiqueta, valor }) {
  return (
    <View style={styles.fila}>
      <Ionicons name={icono} size={20} color={COLORES.textoSuave} />
      <View style={styles.textos}>
        <Text style={styles.etiqueta}>{etiqueta}</Text>
        <Text style={[styles.valor, !valor && styles.valorVacio]}>{valor || 'Sin registrar'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  textos: {
    flex: 1,
    marginLeft: 12,
  },
  etiqueta: {
    fontSize: 13,
    color: COLORES.textoSuave,
  },
  valor: {
    fontSize: 16,
    color: COLORES.texto,
  },
  valorVacio: {
    color: COLORES.textoSuave,
    fontStyle: 'italic',
  },
});
