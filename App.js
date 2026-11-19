import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import LoginScreen from './src/screens/LoginScreen';
import RecuperarPasswordScreen from './src/screens/RecuperarPasswordScreen';
import InicioAdministradorScreen from './src/screens/InicioAdministradorScreen';
import InicioAdoptanteScreen from './src/screens/InicioAdoptanteScreen';
import AnimalesScreen from './src/screens/AnimalesScreen';
import FichaAnimalScreen from './src/screens/FichaAnimalScreen';
import RegistrarAnimalScreen from './src/screens/RegistrarAnimalScreen';
import EditarAnimalScreen from './src/screens/EditarAnimalScreen';
import ProgramarSeguimientoScreen from './src/screens/ProgramarSeguimientoScreen';
import PerfilScreen from './src/screens/PerfilScreen';
import EditarPerfilScreen from './src/screens/EditarPerfilScreen';
import CambiarPasswordScreen from './src/screens/CambiarPasswordScreen';
import RegistroUsuarioScreen from './src/screens/RegistroUsuarioScreen';
import UsuariosScreen from './src/screens/UsuariosScreen';
import PanelScreen from './src/screens/PanelScreen';
import { COLORES } from './src/constants/colores';
import { ROLES } from './src/constants/roles';
import { SesionContext, useSesion } from './src/context/SesionContext';
import { avisarSiTerminaLaSesion } from './src/api/cliente';
import { validarSesion } from './src/services/authService';
import { borrarSesion, guardarSesion, obtenerSesion } from './src/services/sesionService';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const tema = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: COLORES.primario, background: COLORES.fondo },
};

const estiloEncabezado = {
  headerStyle: { backgroundColor: COLORES.fondo },
  headerTintColor: COLORES.texto,
  headerTitleStyle: { fontWeight: 'bold' },
  headerShadowVisible: false,
};

const ICONOS_PESTANAS = {
  Inicio: 'home',
  Animales: 'paw',
  Perfil: 'person',
};

// Barra inferior. El adoptante solo tiene Inicio y Perfil.
function Pestanas() {
  const { usuario } = useSesion();
  const esAdministrador = usuario.rol === ROLES.ADMINISTRADOR;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...estiloEncabezado,
        tabBarActiveTintColor: COLORES.primario,
        tabBarInactiveTintColor: COLORES.textoSuave,
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons
            name={focused ? ICONOS_PESTANAS[route.name] : `${ICONOS_PESTANAS[route.name]}-outline`}
            size={size}
            color={color}
          />
        ),
      })}
    >
      <Tab.Screen
        name="Inicio"
        component={esAdministrador ? InicioAdministradorScreen : InicioAdoptanteScreen}
        options={{ headerShown: false }}
      />
      {esAdministrador && (
        <Tab.Screen
          name="Animales"
          component={AnimalesScreen}
          options={{ title: 'Animales adoptados', tabBarLabel: 'Animales' }}
        />
      )}
      <Tab.Screen
        name="Perfil"
        component={PerfilScreen}
        options={{ title: 'Mi perfil', tabBarLabel: 'Perfil' }}
      />
    </Tab.Navigator>
  );
}

// Al abrir la app se comprueba con el servidor que la sesión guardada siga siendo válida.
// Si el token ya no sirve se borra; si solo falló la conexión se entra con los datos guardados.
const revisarSesionConElServidor = async (sesionGuardada) => {
  try {
    const usuario = await validarSesion();
    const sesionValidada = { ...sesionGuardada, usuario };
    await guardarSesion(sesionValidada);
    return sesionValidada;
  } catch (error) {
    if (error.response) {
      await borrarSesion();
      return null;
    }
    return sesionGuardada;
  }
};

export default function App() {
  const [sesion, setSesion] = useState(null);
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    const verificarSesion = async () => {
      try {
        const sesionGuardada = await obtenerSesion();
        if (sesionGuardada) {
          setSesion(await revisarSesionConElServidor(sesionGuardada));
        }
      } catch (error) {
        console.log('Error al recuperar la sesión:', error);
      } finally {
        setVerificando(false);
      }
    };
    verificarSesion();
  }, []);

  const cerrarSesion = useCallback(async () => {
    try {
      await borrarSesion();
    } catch (error) {
      console.log('Error al cerrar sesión:', error);
    }
    setSesion(null);
  }, []);

  // Si el servidor rechaza la sesión mientras se usa la app, se cierra sola
  useEffect(() => {
    avisarSiTerminaLaSesion((mensaje) => {
      Alert.alert('Sesión finalizada', mensaje ?? 'Vuelve a iniciar sesión.');
      cerrarSesion();
    });
  }, [cerrarSesion]);

  // Cuando el usuario edita su perfil o su foto, se actualiza también la sesión guardada
  const actualizarUsuario = async (usuario) => {
    const nuevaSesion = { ...sesion, usuario };
    setSesion(nuevaSesion);
    try {
      await guardarSesion(nuevaSesion);
    } catch (error) {
      console.log('Error al guardar la sesión:', error);
    }
  };

  if (verificando) {
    return (
      <View style={styles.cargando}>
        <ActivityIndicator size="large" color={COLORES.primario} />
      </View>
    );
  }

  const valorSesion = {
    usuario: sesion?.usuario,
    abrirSesion: setSesion,
    cerrarSesion,
    actualizarUsuario,
  };

  return (
    <SafeAreaProvider>
      <SesionContext.Provider value={valorSesion}>
        <NavigationContainer theme={tema}>
          {/* Sin sesión solo existen Login y Recuperar; con sesión, el resto de la app */}
          <Stack.Navigator screenOptions={estiloEncabezado}>
            {sesion ? (
              <>
                <Stack.Screen name="Principal" component={Pestanas} options={{ headerShown: false }} />
                {sesion.usuario.rol === ROLES.ADMINISTRADOR && (
                  <>
                    <Stack.Screen
                      name="FichaAnimal"
                      component={FichaAnimalScreen}
                      options={({ route }) => ({ title: route.params.nombre })}
                    />
                    <Stack.Screen
                      name="ProgramarSeguimiento"
                      component={ProgramarSeguimientoScreen}
                      options={({ route }) => ({
                        title: route.params.seguimiento
                          ? 'Reprogramar seguimiento'
                          : 'Programar seguimiento',
                      })}
                    />
                    <Stack.Screen
                      name="RegistrarAnimal"
                      component={RegistrarAnimalScreen}
                      options={{ title: 'Registrar animal' }}
                    />
                    <Stack.Screen
                      name="EditarAnimal"
                      component={EditarAnimalScreen}
                      options={{ title: 'Editar animal' }}
                    />
                    <Stack.Screen
                      name="Usuarios"
                      component={UsuariosScreen}
                      options={{ title: 'Gestión de usuarios' }}
                    />
                    <Stack.Screen
                      name="RegistroUsuario"
                      component={RegistroUsuarioScreen}
                      options={{ title: 'Registrar usuario' }}
                    />
                    <Stack.Screen
                      name="Panel"
                      component={PanelScreen}
                      options={{ title: 'Reportes' }}
                    />
                  </>
                )}
                <Stack.Screen
                  name="EditarPerfil"
                  component={EditarPerfilScreen}
                  options={{ title: 'Editar perfil' }}
                />
                <Stack.Screen
                  name="CambiarPassword"
                  component={CambiarPasswordScreen}
                  options={{ title: 'Cambiar contraseña' }}
                />
              </>
            ) : (
              <>
                <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
                <Stack.Screen
                  name="RecuperarPassword"
                  component={RecuperarPasswordScreen}
                  options={{ title: 'Recuperar contraseña' }}
                />
              </>
            )}
          </Stack.Navigator>
        </NavigationContainer>
        <StatusBar style="dark" />
      </SesionContext.Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  cargando: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORES.fondo,
  },
});
