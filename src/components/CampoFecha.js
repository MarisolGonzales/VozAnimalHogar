import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { COLORES } from '../constants/colores';
import { fechaAHora, fechaATexto, formatearHora } from '../utils/fechas';

// Al tocarlo abre el calendario del celular. Con "conHora", después pide también la hora.
export default function CampoFecha({
  etiqueta,
  valor,
  onCambiar,
  fechaMinima,
  fechaMaxima,
  conHora = false,
}) {
  const abrirReloj = (fechaElegida) => {
    DateTimePickerAndroid.open({
      value: fechaElegida,
      mode: 'time',
      onValueChange: (evento, hora) => {
        const fechaConHora = new Date(fechaElegida);
        fechaConHora.setHours(hora.getHours(), hora.getMinutes(), 0, 0);
        onCambiar(fechaConHora);
      },
    });
  };

  const abrirCalendario = () => {
    DateTimePickerAndroid.open({
      value: valor,
      mode: 'date',
      minimumDate: fechaMinima,
      maximumDate: fechaMaxima,
      onValueChange: (evento, fecha) => (conHora ? abrirReloj(fecha) : onCambiar(fecha)),
    });
  };

  const texto = conHora
    ? `${fechaATexto(valor)} · ${formatearHora(fechaAHora(valor))}`
    : fechaATexto(valor);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <Pressable
        style={({ pressed }) => [styles.caja, pressed && { opacity: 0.7 }]}
        onPress={abrirCalendario}
      >
        <Ionicons name="calendar-outline" size={20} color={COLORES.textoSuave} />
        <Text style={styles.texto}>{texto}</Text>
        <Ionicons name="chevron-down" size={20} color={COLORES.textoSuave} />
      </Pressable>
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
  texto: {
    flex: 1,
    fontSize: 16,
    color: COLORES.texto,
    marginLeft: 10,
  },
});
