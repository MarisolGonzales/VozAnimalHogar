import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORES } from '../constants/colores';

// Mensaje para los casos que ya no están activos (finalizado o en devolución)
export default function AvisoCaso({ animal }) {
  if (animal.estadoCaso === 'cerrado') {
    return (
      <View style={[styles.aviso, { backgroundColor: COLORES.exitoFondo }]}>
        <Ionicons name="heart" size={26} color={COLORES.exito} />
        <View style={styles.textos}>
          <Text style={[styles.titulo, { color: COLORES.exito }]}>¡Felicidades!</Text>
          <Text style={styles.texto}>
            {animal.nombre} es feliz en su nuevo hogar. El seguimiento culminó con éxito.
          </Text>
        </View>
      </View>
    );
  }

  if (animal.estadoCaso === 'devolucion') {
    return (
      <View style={[styles.aviso, { backgroundColor: COLORES.errorFondo }]}>
        <Ionicons name="return-down-back" size={26} color={COLORES.error} />
        <View style={styles.textos}>
          <Text style={[styles.titulo, { color: COLORES.error }]}>En proceso de devolución</Text>
          <Text style={styles.texto}>{animal.nombre} está regresando al albergue.</Text>
        </View>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    marginBottom: 4,
  },
  textos: {
    flex: 1,
    marginLeft: 10,
  },
  titulo: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  texto: {
    fontSize: 14,
    color: COLORES.texto,
    lineHeight: 20,
  },
});
