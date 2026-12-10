import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import BotonPdf from '../components/BotonPdf';
import BotonPrincipal from '../components/BotonPrincipal';
import MensajeError from '../components/MensajeError';
import { COLORES } from '../constants/colores';
import { ESTADOS_CASO } from '../constants/animales';
import { ESTADOS_SEGUIMIENTO } from '../constants/seguimientos';
import { obtenerIndicadores } from '../services/panelService';
import { mensajeDeError } from '../api/cliente';
import { useSesion } from '../context/SesionContext';
import { htmlReporte, nombreArchivoReporte } from '../utils/reportePdf';

export default function PanelScreen({ navigation }) {
  const [indicadores, setIndicadores] = useState(null);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState('');
  const { usuario } = useSesion();

  const cargarIndicadores = useCallback(async () => {
    try {
      setError('');
      setIndicadores(await obtenerIndicadores());
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }, []);

  // Los totales se vuelven a pedir cada vez que se entra a la pantalla
  useEffect(() => {
    return navigation.addListener('focus', cargarIndicadores);
  }, [navigation, cargarIndicadores]);

  const actualizar = async () => {
    setActualizando(true);
    await cargarIndicadores();
    setActualizando(false);
  };

  if (!indicadores) {
    return (
      <View style={styles.centrado}>
        {error === '' ? (
          <ActivityIndicator size="large" color={COLORES.primario} />
        ) : (
          <>
            <MensajeError mensaje={error} />
            <BotonPrincipal titulo="Reintentar" variante="contorno" onPress={actualizar} />
          </>
        )}
      </View>
    );
  }

  const { casos, seguimientos, usuarios } = indicadores;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contenido}
      refreshControl={<RefreshControl refreshing={actualizando} onRefresh={actualizar} />}
    >
      <MensajeError mensaje={error} />

      <Text style={styles.tituloSeccion}>Casos de adopción</Text>
      <View style={styles.tarjetas}>
        <Indicador titulo="Total" valor={casos.total} icono="folder-outline" />
        <Indicador
          titulo="Activos"
          valor={casos.activos}
          icono="paw"
          colores={ESTADOS_CASO.activo}
        />
        <Indicador
          titulo="Finalizados"
          valor={casos.cerrados}
          icono="heart"
          colores={ESTADOS_CASO.cerrado}
        />
        <Indicador
          titulo="En devolución"
          valor={casos.devolucion}
          icono="return-down-back"
          colores={ESTADOS_CASO.devolucion}
        />
      </View>
      <Text style={styles.nota}>
        {casos.perros} perros y {casos.gatos} gatos registrados.
      </Text>

      <Text style={styles.tituloSeccion}>Seguimientos</Text>
      <View style={styles.tarjetas}>
        <Indicador
          titulo="Pendientes"
          valor={seguimientos.pendientes}
          icono="time-outline"
          colores={ESTADOS_SEGUIMIENTO.pendiente}
        />
        <Indicador
          titulo="Vencidos"
          valor={seguimientos.vencidos}
          icono="alert-circle-outline"
          colores={ESTADOS_SEGUIMIENTO.vencido}
        />
        <Indicador
          titulo="Realizados"
          valor={seguimientos.realizados}
          icono="checkmark-circle-outline"
          colores={ESTADOS_SEGUIMIENTO.realizado}
        />
        <Indicador titulo="Total" valor={seguimientos.total} icono="calendar-outline" />
      </View>
      {seguimientos.vencidos > 0 && (
        <Text style={styles.aviso}>
          Hay {seguimientos.vencidos} seguimiento(s) vencido(s). Revísalos en la lista de animales.
        </Text>
      )}

      <Text style={styles.tituloSeccion}>Usuarios</Text>
      <View style={styles.tarjetas}>
        <Indicador titulo="Adoptantes" valor={usuarios.adoptantes} icono="people-outline" />
        <Indicador
          titulo="Administradores"
          valor={usuarios.administradores}
          icono="shield-checkmark-outline"
        />
        <Indicador
          titulo="Desactivados"
          valor={usuarios.inactivos}
          icono="lock-closed-outline"
          colores={ESTADOS_CASO.devolucion}
        />
      </View>

      <View style={styles.boton}>
        <BotonPdf
          titulo="Descargar reporte en PDF"
          crearHtml={() => htmlReporte(indicadores, usuario.nombre)}
          nombreArchivo={nombreArchivoReporte()}
        />
      </View>
      <View style={styles.botonSecundario}>
        <BotonPrincipal
          titulo="Ver animales adoptados"
          variante="contorno"
          onPress={() => navigation.navigate('Principal', { screen: 'Animales' })}
        />
      </View>
    </ScrollView>
  );
}

// Tarjeta con un total. "colores" viene de la lista de estados para usar el mismo color.
function Indicador({ titulo, valor, icono, colores }) {
  const fondo = colores?.fondo ?? COLORES.primarioSuave;
  const color = colores?.texto ?? COLORES.primario;

  return (
    <View style={styles.tarjeta}>
      <View style={[styles.circulo, { backgroundColor: fondo }]}>
        <Ionicons name={icono} size={22} color={color} />
      </View>
      <Text style={[styles.valor, { color }]}>{valor}</Text>
      <Text style={styles.titulo}>{titulo}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORES.fondo,
  },
  centrado: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORES.fondo,
    padding: 24,
  },
  contenido: {
    padding: 24,
  },
  tituloSeccion: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORES.texto,
    marginBottom: 12,
    marginTop: 8,
  },
  tarjetas: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  tarjeta: {
    width: '48%',
    backgroundColor: COLORES.superficie,
    borderRadius: 16,
    padding: 16,
    elevation: 2,
  },
  circulo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  valor: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  titulo: {
    fontSize: 14,
    color: COLORES.textoSuave,
  },
  nota: {
    fontSize: 13,
    color: COLORES.textoSuave,
    marginTop: 12,
  },
  aviso: {
    fontSize: 13,
    color: COLORES.error,
    marginTop: 12,
  },
  boton: {
    marginTop: 28,
  },
  botonSecundario: {
    marginTop: 12,
  },
});
