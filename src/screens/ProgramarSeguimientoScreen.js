import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';

import BotonPrincipal from '../components/BotonPrincipal';
import CampoFecha from '../components/CampoFecha';
import MensajeError from '../components/MensajeError';
import Selector from '../components/Selector';
import { COLORES } from '../constants/colores';
import { TIPOS_SEGUIMIENTO } from '../constants/seguimientos';
import { programarSeguimiento, reprogramarSeguimiento } from '../services/seguimientoService';
import { mensajeDeError } from '../api/cliente';
import { fechaAHora, fechaAIso, fechaATexto, formatearHora } from '../utils/fechas';

const OPCIONES_TIPO = Object.entries(TIPOS_SEGUIMIENTO).map(([valor, etiqueta]) => ({
  valor,
  etiqueta,
}));

// Por defecto se propone mañana a las 10:00 a. m.
const mananaALas10 = () => {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + 1);
  fecha.setHours(10, 0, 0, 0);
  return fecha;
};

// La misma pantalla sirve para programar uno nuevo y para reprogramar uno que ya existe
export default function ProgramarSeguimientoScreen({ route, navigation }) {
  const { animalId, nombre, seguimiento } = route.params;
  const [fecha, setFecha] = useState(
    seguimiento ? new Date(`${seguimiento.fecha}T${seguimiento.hora}`) : mananaALas10
  );
  const [tipo, setTipo] = useState(seguimiento?.tipo ?? 'visita');
  const [mensajeServidor, setMensajeServidor] = useState('');
  const [cargando, setCargando] = useState(false);

  const guardar = async () => {
    setMensajeServidor('');
    if (fecha <= new Date()) {
      setMensajeServidor('La hora elegida ya pasó. Elige una hora futura.');
      return;
    }

    const hora = fechaAHora(fecha);
    const datos = { fecha: fechaAIso(fecha), hora, tipo };
    setCargando(true);
    try {
      if (seguimiento) {
        await reprogramarSeguimiento(animalId, seguimiento.id, datos);
      } else {
        await programarSeguimiento(animalId, datos);
      }
      Alert.alert(
        seguimiento ? 'Seguimiento reprogramado' : 'Seguimiento programado',
        `${nombre} tiene un seguimiento el ${fechaATexto(fecha)} a las ${formatearHora(hora)}.`,
        [{ text: 'Aceptar', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      setMensajeServidor(mensajeDeError(error));
    } finally {
      setCargando(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Text style={styles.instruccion}>
        {seguimiento
          ? `Elige la nueva fecha, hora y tipo del seguimiento de ${nombre}.`
          : `Elige la fecha, la hora y el tipo del próximo seguimiento de ${nombre}.`}
      </Text>

      <MensajeError mensaje={mensajeServidor} />

      <CampoFecha
        etiqueta="Fecha y hora del seguimiento"
        valor={fecha}
        onCambiar={setFecha}
        fechaMinima={new Date()}
        conHora
      />

      <Selector etiqueta="Tipo" opciones={OPCIONES_TIPO} valor={tipo} onCambiar={setTipo} />

      <BotonPrincipal
        titulo={seguimiento ? 'Guardar cambios' : 'Programar'}
        onPress={guardar}
        cargando={cargando}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: {
    padding: 24,
  },
  instruccion: {
    fontSize: 15,
    color: COLORES.textoSuave,
    lineHeight: 22,
    marginBottom: 20,
  },
});
