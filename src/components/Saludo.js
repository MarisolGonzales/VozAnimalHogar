import { Pressable, StyleSheet, Text, View } from 'react-native';
import Avatar from './Avatar';
import { COLORES } from '../constants/colores';
import { NOMBRE_ROL } from '../constants/roles';

export default function Saludo({ usuario, onPressAvatar }) {
  return (
    <View style={styles.cabecera}>
      <View style={styles.textos}>
        <Text style={styles.saludo}>Hola, {usuario.nombre}</Text>
        <View style={styles.rol}>
          <Text style={styles.textoRol}>{NOMBRE_ROL[usuario.rol] ?? usuario.rol}</Text>
        </View>
      </View>
      <Pressable onPress={onPressAvatar} accessibilityLabel="Ver mi perfil">
        <Avatar usuario={usuario} tamano={56} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textos: {
    flex: 1,
    marginRight: 12,
  },
  saludo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORES.texto,
  },
  rol: {
    alignSelf: 'flex-start',
    backgroundColor: COLORES.primarioSuave,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginTop: 8,
  },
  textoRol: {
    color: COLORES.primario,
    fontWeight: '600',
    fontSize: 14,
  },
});
