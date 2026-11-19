import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { COLORES } from '../constants/colores';

// Variantes: "relleno" (por defecto), "contorno" y "peligro" (contorno rojo)
export default function BotonPrincipal({ titulo, onPress, cargando = false, variante = 'relleno' }) {
  const esContorno = variante !== 'relleno';
  const color = variante === 'peligro' ? COLORES.error : COLORES.primario;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.boton,
        esContorno && [styles.botonContorno, { borderColor: color }],
        (pressed || cargando) && { opacity: 0.7 },
      ]}
      onPress={onPress}
      disabled={cargando}
    >
      {cargando ? (
        <ActivityIndicator color={esContorno ? color : COLORES.blanco} />
      ) : (
        <Text style={[styles.texto, esContorno && { color }]}>{titulo}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    backgroundColor: COLORES.primario,
    borderRadius: 12,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  botonContorno: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
  },
  texto: {
    color: COLORES.blanco,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
