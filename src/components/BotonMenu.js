import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORES } from '../constants/colores';

// Botón cuadrado con ícono para el menú del inicio
export default function BotonMenu({ titulo, icono, onPress }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.boton, pressed && { opacity: 0.7 }]}
      onPress={onPress}
    >
      <View style={styles.circulo}>
        <Ionicons name={icono} size={30} color={COLORES.primario} />
      </View>
      <Text style={styles.titulo}>{titulo}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    width: '48%',
    aspectRatio: 1,
    backgroundColor: COLORES.superficie,
    borderRadius: 20,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  circulo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORES.primarioSuave,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  titulo: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORES.texto,
    textAlign: 'center',
  },
});
