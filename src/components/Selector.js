import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORES } from '../constants/colores';

// Botones para elegir una sola opción. opciones: [{ valor, etiqueta }]
export default function Selector({ etiqueta, opciones, valor, onCambiar }) {
  return (
    <View style={styles.contenedor}>
      {etiqueta && <Text style={styles.etiqueta}>{etiqueta}</Text>}
      <View style={styles.opciones}>
        {opciones.map((opcion) => {
          const activa = opcion.valor === valor;
          return (
            <Pressable
              key={opcion.valor}
              style={[styles.opcion, activa && styles.opcionActiva]}
              onPress={() => onCambiar(opcion.valor)}
            >
              <Text style={[styles.texto, activa && styles.textoActivo]}>{opcion.etiqueta}</Text>
            </Pressable>
          );
        })}
      </View>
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
  opciones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  // Dos opciones por fila, todas del mismo ancho
  opcion: {
    flexBasis: '40%',
    flexGrow: 1,
    minHeight: 44,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORES.borde,
    backgroundColor: COLORES.superficie,
    alignItems: 'center',
    justifyContent: 'center',
  },
  opcionActiva: {
    borderColor: COLORES.primario,
    backgroundColor: COLORES.primarioSuave,
  },
  // El mismo grosor de letra en ambos estados evita que los botones cambien de tamaño
  texto: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORES.textoSuave,
  },
  textoActivo: {
    color: COLORES.primario,
  },
});
