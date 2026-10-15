import { ActivityIndicator, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AvisoCaso from './AvisoCaso';
import EtiquetaEstado from './EtiquetaEstado';
import FilaDato from './FilaDato';
import FotoAnimal from './FotoAnimal';
import { COLORES } from '../constants/colores';
import { ESPECIES, SEXOS } from '../constants/animales';
import { ESTADOS_SEGUIMIENTO, TIPOS_SEGUIMIENTO } from '../constants/seguimientos';
import { formatearFecha, formatearHora } from '../utils/fechas';
import { textoEdad } from '../utils/animales';

export default function TarjetaMascota({ animal, onCambiarFoto, subiendoFoto }) {
  const { width } = useWindowDimensions();
  const anchoFoto = width - 48;

  return (
    <View style={styles.tarjeta}>
      <Pressable onPress={onCambiarFoto} disabled={subiendoFoto} accessibilityLabel="Cambiar foto">
        <FotoAnimal animal={animal} tamano={anchoFoto} redondeada={false} />
        <View style={styles.botonCamara}>
          <Ionicons name="camera" size={18} color={COLORES.blanco} />
          <Text style={styles.textoCamara}>Cambiar foto</Text>
        </View>
        {subiendoFoto && (
          <View style={styles.cargando}>
            <ActivityIndicator size="large" color={COLORES.blanco} />
          </View>
        )}
      </Pressable>

      <View style={styles.datos}>
        <Text style={styles.nombre}>{animal.nombre}</Text>

        <AvisoCaso animal={animal} />

        {animal.estadoCaso === 'activo' && animal.proximoSeguimiento && (
          <View style={styles.seguimiento}>
            <Ionicons name="calendar" size={22} color={COLORES.primario} />
            <View style={styles.seguimientoTextos}>
              <Text style={styles.seguimientoTitulo}>Próximo seguimiento</Text>
              <Text style={styles.seguimientoDetalle}>
                {formatearFecha(animal.proximoSeguimiento.fecha)} ·{' '}
                {formatearHora(animal.proximoSeguimiento.hora)}
              </Text>
              <Text style={styles.seguimientoTitulo}>
                {TIPOS_SEGUIMIENTO[animal.proximoSeguimiento.tipo]}
              </Text>
            </View>
            <EtiquetaEstado
              estado={animal.proximoSeguimiento.estado}
              estados={ESTADOS_SEGUIMIENTO}
            />
          </View>
        )}

        <FilaDato icono="paw-outline" etiqueta="Especie y raza" valor={`${ESPECIES[animal.especie]} · ${animal.raza}`} />
        <FilaDato icono="calendar-outline" etiqueta="Edad" valor={textoEdad(animal.edad)} />
        <FilaDato icono="male-female-outline" etiqueta="Sexo" valor={SEXOS[animal.sexo]} />
        <FilaDato icono="medkit-outline" etiqueta="Estado de salud" valor={animal.estadoSalud} />
        <FilaDato icono="home-outline" etiqueta="Adoptado el" valor={formatearFecha(animal.fechaAdopcion)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: COLORES.superficie,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    elevation: 2,
  },
  botonCamara: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  textoCamara: {
    color: COLORES.blanco,
    fontWeight: '600',
    marginLeft: 6,
  },
  cargando: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  datos: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  nombre: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORES.texto,
    marginTop: 8,
  },
  seguimiento: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORES.primarioSuave,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    marginBottom: 4,
  },
  seguimientoTextos: {
    flex: 1,
    marginHorizontal: 10,
  },
  seguimientoTitulo: {
    fontSize: 13,
    color: COLORES.textoSuave,
  },
  seguimientoDetalle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORES.texto,
  },
});
