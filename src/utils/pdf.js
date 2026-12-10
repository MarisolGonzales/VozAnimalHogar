import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { COLORES } from '../constants/colores';
import { fechaAHora, fechaATexto, formatearHora } from './fechas';

// Evita que un texto con < o & rompa el HTML
export const escapar = (texto) =>
  String(texto ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Etiqueta de color como las de la app. "datos" viene de ESTADOS_CASO o ESTADOS_SEGUIMIENTO
export const etiqueta = (datos) =>
  `<span class="etiqueta" style="background:${datos.fondo};color:${datos.texto}">${datos.nombre}</span>`;

export const fechaParaArchivo = () => fechaATexto(new Date()).replace(/\//g, '-');

// Estructura común: cabecera con el nombre del albergue, contenido y pie
export const documentoHtml = (titulo, generadoPor, contenido) => {
  const ahora = new Date();

  return `
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      @page { margin: 32px; }
      body { font-family: sans-serif; color: ${COLORES.texto}; font-size: 13px; }
      .cabecera { border-bottom: 3px solid ${COLORES.primario}; padding-bottom: 12px; }
      h1 { color: ${COLORES.primario}; margin: 0; font-size: 24px; }
      .subtitulo { color: ${COLORES.textoSuave}; margin: 4px 0 0; }
      h2 { font-size: 16px; margin: 28px 0 8px; }
      table { width: 100%; border-collapse: collapse; }
      th { text-align: left; background: ${COLORES.primarioSuave}; padding: 8px; }
      td { padding: 8px; border-bottom: 1px solid ${COLORES.borde}; vertical-align: top; }
      .numero { text-align: right; }
      .dato { color: ${COLORES.textoSuave}; width: 35%; }
      .total td { font-weight: bold; }
      .nota { color: ${COLORES.textoSuave}; font-size: 12px; margin-top: 6px; }
      .etiqueta { padding: 2px 10px; border-radius: 10px; font-size: 12px; font-weight: bold; }
      .pie { margin-top: 40px; color: ${COLORES.textoSuave}; font-size: 11px; text-align: center; }
      ${contenido.estilos ?? ''}
    </style>
  </head>
  <body>
    <div class="cabecera">
      <h1>Voz Animal Hogar</h1>
      <p class="subtitulo">${titulo}</p>
      <p class="subtitulo">
        Generado el ${fechaATexto(ahora)} a las ${formatearHora(fechaAHora(ahora))}
        por ${escapar(generadoPor)}
      </p>
    </div>
    ${contenido.cuerpo}
    <p class="pie">Documento generado desde la app Voz Animal Hogar.</p>
  </body>
</html>`;
};

// Abre el diálogo de Android donde se elige "Guardar como PDF" y la carpeta (por ejemplo, Descargas)
export const guardarPdf = async (html) => {
  await Print.printAsync({ html });
};

// Crea el PDF y abre el menú para enviarlo (WhatsApp, correo, Drive...).
// Se vuelve a escribir en la caché de la app porque en Expo Go
// expo-sharing no puede leer la carpeta donde lo deja expo-print.
export const compartirPdf = async (html, nombreArchivo) => {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Este celular no permite compartir archivos.');
  }

  const { base64 } = await Print.printToFileAsync({ html, base64: true });
  const archivo = new File(Paths.cache, nombreArchivo);
  archivo.create({ overwrite: true });
  await archivo.write(base64, { encoding: 'base64' });

  await Sharing.shareAsync(archivo.uri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: 'Compartir PDF',
  });
};
