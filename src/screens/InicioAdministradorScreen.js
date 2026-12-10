import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import BotonMenu from '../components/BotonMenu';
import Saludo from '../components/Saludo';
import { COLORES } from '../constants/colores';
import { useSesion } from '../context/SesionContext';

export default function InicioAdministradorScreen({ navigation }) {
  const { usuario } = useSesion();
  const { top } = useSafeAreaInsets();

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.contenido, { paddingTop: top + 24 }]}>
      <Saludo usuario={usuario} onPressAvatar={() => navigation.navigate('Perfil')} />

      <Text style={styles.pregunta}>¿Qué quieres hacer hoy?</Text>

      <View style={styles.menu}>
        <BotonMenu
          titulo="Animales adoptados"
          icono="paw"
          onPress={() => navigation.navigate('Animales')}
        />
        <BotonMenu
          titulo="Registrar animal"
          icono="add-circle"
          onPress={() => navigation.navigate('RegistrarAnimal')}
        />
        <BotonMenu
          titulo="Usuarios"
          icono="people"
          onPress={() => navigation.navigate('Usuarios')}
        />
        <BotonMenu
          titulo="Registrar usuario"
          icono="person-add"
          onPress={() => navigation.navigate('RegistroUsuario')}
        />
        <BotonMenu
          titulo="Reportes"
          icono="stats-chart"
          onPress={() => navigation.navigate('Panel')}
        />
        <BotonMenu
          titulo="Mi perfil"
          icono="person-circle"
          onPress={() => navigation.navigate('Perfil')}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORES.fondo,
  },
  contenido: {
    padding: 24,
  },
  pregunta: {
    fontSize: 17,
    color: COLORES.textoSuave,
    marginTop: 28,
    marginBottom: 16,
  },
  menu: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 16,
  },
});
