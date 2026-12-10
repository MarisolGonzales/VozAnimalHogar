import { useState } from 'react';
import { Alert } from 'react-native';
import BotonPrincipal from './BotonPrincipal';
import { compartirPdf, guardarPdf } from '../utils/pdf';

// "crearHtml" arma el documento cuando se toca el botón; puede ser async
export default function BotonPdf({ titulo = 'Descargar PDF', crearHtml, nombreArchivo, variante }) {
  const [cargando, setCargando] = useState(false);

  const generar = async (accion) => {
    setCargando(true);
    try {
      const html = await crearHtml();
      await accion(html, nombreArchivo);
    } catch (e) {
      Alert.alert('No se pudo crear el PDF', e.message);
    } finally {
      setCargando(false);
    }
  };

  const preguntar = () => {
    Alert.alert('Documento en PDF', '¿Qué quieres hacer con el PDF?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Compartir', onPress: () => generar(compartirPdf) },
      { text: 'Guardar', onPress: () => generar(guardarPdf) },
    ]);
  };

  return <BotonPrincipal titulo={titulo} onPress={preguntar} cargando={cargando} variante={variante} />;
}
