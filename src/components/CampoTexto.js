import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORES } from '../constants/colores';

// Campo de formulario
export default function CampoTexto({ etiqueta, icono, error, esPassword = false, ...props }) {
  const [verTexto, setVerTexto] = useState(false);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>

      <View style={[styles.caja, error && styles.cajaError]}>
        <Ionicons name={icono} size={20} color={error ? COLORES.error : COLORES.textoSuave} />
        <TextInput
          style={styles.input}
          placeholderTextColor={COLORES.textoSuave}
          secureTextEntry={esPassword && !verTexto}
          {...props}
        />
        {esPassword && (
          <Pressable
            onPress={() => setVerTexto(!verTexto)}
            hitSlop={10}
            accessibilityLabel={verTexto ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            <Ionicons
              name={verTexto ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={COLORES.textoSuave}
            />
          </Pressable>
        )}
      </View>

      {error && <Text style={styles.textoError}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    marginBottom: 16,
  },
  etiqueta: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORES.texto,
    marginBottom: 6,
  },
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORES.superficie,
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 52,
  },
  cajaError: {
    borderColor: COLORES.error,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: COLORES.texto,
    marginLeft: 10,
    paddingVertical: 12,
  },
  textoError: {
    fontSize: 13,
    color: COLORES.error,
    marginTop: 4,
  },
});
