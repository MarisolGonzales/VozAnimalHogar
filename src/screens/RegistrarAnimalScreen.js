import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import BotonPrincipal from '../components/BotonPrincipal';
import CampoFecha from '../components/CampoFecha';
import CampoTexto from '../components/CampoTexto';
import FotoAnimal from '../components/FotoAnimal';
import MensajeError from '../components/MensajeError';
import Selector from '../components/Selector';
import { COLORES } from '../constants/colores';
import { ESPECIES, SEXOS } from '../constants/animales';
import { registrarAnimal } from '../services/animalService';
import { obtenerAdoptantes } from '../services/usuarioService';
import { mensajeDeError } from '../api/cliente';
import { fechaAIso } from '../utils/fechas';
import { pedirFoto } from '../utils/fotos';

const aOpciones = (objeto) =>
  Object.entries(objeto).map(([valor, etiqueta]) => ({ valor, etiqueta }));

export default function RegistrarAnimalScreen({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [especie, setEspecie] = useState('perro');
  const [raza, setRaza] = useState('');
  const [edad, setEdad] = useState('');
  const [sexo, setSexo] = useState('hembra');
  const [estadoSalud, setEstadoSalud] = useState('');
  const [fechaAdopcion, setFechaAdopcion] = useState(new Date());
  const [adoptanteId, setAdoptanteId] = useState(null);
  const [foto, setFoto] = useState(null);

  const [adoptantes, setAdoptantes] = useState(null);
  const [errores, setErrores] = useState({});
  const [mensajeServidor, setMensajeServidor] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    const cargarAdoptantes = async () => {
      try {
        setAdoptantes(await obtenerAdoptantes());
      } catch (error) {
        setAdoptantes([]);
        setMensajeServidor(mensajeDeError(error));
      }
    };
    cargarAdoptantes();
  }, []);

  const limpiarError = (campo) => {
    setErrores({ ...errores, [campo]: null });
  };

  const validar = () => {
    const nuevosErrores = {};
    const edadNumero = Number(edad);

    if (nombre.trim() === '') nuevosErrores.nombre = 'Ingresa el nombre.';
    if (raza.trim() === '') nuevosErrores.raza = 'Ingresa la raza (por ejemplo, Mestizo).';
    if (edad.trim() === '' || !Number.isInteger(edadNumero) || edadNumero > 30) {
      nuevosErrores.edad = 'Ingresa una edad entre 0 y 30 años.';
    }
    if (estadoSalud.trim() === '') nuevosErrores.estadoSalud = 'Describe su estado de salud.';
    if (!adoptanteId) nuevosErrores.adoptante = 'Selecciona al adoptante.';

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const guardar = async () => {
    setMensajeServidor('');
    if (!validar()) return;

    setCargando(true);
    try {
      const animal = await registrarAnimal({
        nombre: nombre.trim(),
        especie,
        raza: raza.trim(),
        edad: Number(edad),
        sexo,
        estadoSalud: estadoSalud.trim(),
        fechaAdopcion: fechaAIso(fechaAdopcion),
        adoptanteId,
        imagenBase64: foto?.base64,
      });
      Alert.alert('Animal registrado', `${animal.nombre} se registró correctamente.`, [
        { text: 'Aceptar', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      setMensajeServidor(mensajeDeError(error));
    } finally {
      setCargando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <MensajeError mensaje={mensajeServidor} />

        <Pressable style={styles.foto} onPress={() => pedirFoto('Foto del animal', setFoto)}>
          <FotoAnimal animal={{ especie }} uri={foto?.uri} tamano={110} />
          <Text style={styles.textoFoto}>{foto ? 'Cambiar foto' : 'Agregar foto (opcional)'}</Text>
        </Pressable>

        <CampoTexto
          etiqueta="Nombre"
          icono="paw-outline"
          placeholder="Nombre del animal"
          value={nombre}
          onChangeText={(texto) => {
            setNombre(texto);
            limpiarError('nombre');
          }}
          error={errores.nombre}
          autoCapitalize="words"
        />

        <Selector etiqueta="Especie" opciones={aOpciones(ESPECIES)} valor={especie} onCambiar={setEspecie} />

        <CampoTexto
          etiqueta="Raza"
          icono="ribbon-outline"
          placeholder="Mestizo"
          value={raza}
          onChangeText={(texto) => {
            setRaza(texto);
            limpiarError('raza');
          }}
          error={errores.raza}
          autoCapitalize="words"
        />

        <CampoTexto
          etiqueta="Edad (años)"
          icono="calendar-outline"
          placeholder="0 si tiene menos de un año"
          value={edad}
          onChangeText={(texto) => {
            setEdad(texto);
            limpiarError('edad');
          }}
          error={errores.edad}
          keyboardType="number-pad"
          maxLength={2}
        />

        <Selector etiqueta="Sexo" opciones={aOpciones(SEXOS)} valor={sexo} onCambiar={setSexo} />

        <CampoTexto
          etiqueta="Estado de salud"
          icono="medkit-outline"
          placeholder="Sano, esterilizado y vacunado"
          value={estadoSalud}
          onChangeText={(texto) => {
            setEstadoSalud(texto);
            limpiarError('estadoSalud');
          }}
          error={errores.estadoSalud}
        />

        <CampoFecha
          etiqueta="Fecha de adopción"
          valor={fechaAdopcion}
          onCambiar={setFechaAdopcion}
          fechaMaxima={new Date()}
        />

        <Text style={styles.etiqueta}>Adoptante</Text>
        {adoptantes === null ? (
          <ActivityIndicator color={COLORES.primario} style={styles.cargandoAdoptantes} />
        ) : adoptantes.length === 0 ? (
          <Text style={styles.ayuda}>
            No hay adoptantes registrados. Primero crea su cuenta en “Registrar usuario”.
          </Text>
        ) : (
          <View style={[styles.adoptantes, errores.adoptante && styles.adoptantesError]}>
            {adoptantes.map((adoptante) => {
              const elegido = adoptante.id === adoptanteId;
              return (
                <Pressable
                  key={adoptante.id}
                  style={styles.adoptante}
                  onPress={() => {
                    setAdoptanteId(adoptante.id);
                    limpiarError('adoptante');
                  }}
                >
                  <Ionicons
                    name={elegido ? 'radio-button-on' : 'radio-button-off'}
                    size={22}
                    color={elegido ? COLORES.primario : COLORES.textoSuave}
                  />
                  <View style={styles.adoptanteTextos}>
                    <Text style={styles.adoptanteNombre}>{adoptante.nombre}</Text>
                    <Text style={styles.ayuda}>{adoptante.correo}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
        {errores.adoptante && <Text style={styles.textoError}>{errores.adoptante}</Text>}

        <View style={styles.boton}>
          <BotonPrincipal titulo="Registrar animal" onPress={guardar} cargando={cargando} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  foto: {
    alignItems: 'center',
    marginBottom: 20,
  },
  textoFoto: {
    color: COLORES.primario,
    fontWeight: '600',
    fontSize: 15,
    marginTop: 8,
  },
  etiqueta: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORES.texto,
    marginBottom: 6,
  },
  cargandoAdoptantes: {
    marginVertical: 12,
  },
  adoptantes: {
    backgroundColor: COLORES.superficie,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORES.borde,
  },
  adoptantesError: {
    borderColor: COLORES.error,
  },
  adoptante: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  adoptanteTextos: {
    marginLeft: 12,
    flex: 1,
  },
  adoptanteNombre: {
    fontSize: 16,
    color: COLORES.texto,
  },
  ayuda: {
    fontSize: 13,
    color: COLORES.textoSuave,
  },
  textoError: {
    fontSize: 13,
    color: COLORES.error,
    marginTop: 4,
  },
  boton: {
    marginTop: 24,
  },
});
