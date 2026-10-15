import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORES } from '../constants/colores';

export default function MensajeError({ mensaje }) {
  if (!mensaje) return null;

  return (
    <View style={styles.alerta}>
      <Ionicons name="alert-circle" size={20} color={COLORES.error} />
      <Text style={styles.texto}>{mensaje}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  alerta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORES.errorFondo,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  texto: {
    flex: 1,
    color: COLORES.error,
    fontSize: 14,
    marginLeft: 8,
  },
});
