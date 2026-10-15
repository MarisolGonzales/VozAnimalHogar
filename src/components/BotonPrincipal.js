import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { COLORES } from '../constants/colores';

export default function BotonPrincipal({ titulo, onPress, cargando = false, variante = 'relleno' }) {
  const esContorno = variante === 'contorno';

  return (
    <Pressable
      style={({ pressed }) => [
        styles.boton,
        esContorno && styles.botonContorno,
        (pressed || cargando) && { opacity: 0.7 },
      ]}
      onPress={onPress}
      disabled={cargando}
    >
      {cargando ? (
        <ActivityIndicator color={esContorno ? COLORES.primario : COLORES.blanco} />
      ) : (
        <Text style={[styles.texto, esContorno && styles.textoContorno]}>{titulo}</Text>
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
    borderColor: COLORES.primario,
  },
  texto: {
    color: COLORES.blanco,
    fontSize: 16,
    fontWeight: 'bold',
  },
  textoContorno: {
    color: COLORES.primario,
  },
});
