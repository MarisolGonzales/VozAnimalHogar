import { File, Paths } from 'expo-file-system';
import { COLORES } from '../constants/colores';
import { ESPECIES, ESTADOS_CASO, SEXOS } from '../constants/animales';
import { ESTADOS_SEGUIMIENTO, TIPOS_SEGUIMIENTO } from '../constants/seguimientos';
import { SERVIDOR_URL } from '../config';
import { textoEdad } from './animales';
import { formatearFecha, formatearHora } from './fechas';
import { documentoHtml, escapar, etiqueta, fechaParaArchivo } from './pdf';

// La foto se descarga y se mete dentro del PDF; si falla, la ficha sale sin foto
const fotoEnBase64 = async (fotoUrl) => {
  if (!fotoUrl) return null;
  try {
    const destino = new File(Paths.cache, 'foto_ficha.jpg');
    const archivo = await File.downloadFileAsync(SERVIDOR_URL + fotoUrl, destino, {
      idempotent: true,
    });
    return await archivo.base64();
  } catch {
    return null;
  }
};

const filaDato = (nombre, valor) =>
  `<tr><td class="dato">${nombre}</td><td>${valor ? escapar(valor) : '<i>Sin registrar</i>'}</td></tr>`;

const tablaSeguimientos = (seguimientos) => {
  if (seguimientos.length === 0) {
    return '<p class="nota">Aún no tiene seguimientos programados.</p>';
  }

  const contar = (estado) => seguimientos.filter((s) => s.estado === estado).length;
  const filas = seguimientos
    .map(
      (s) => `
      <tr>
        <td>${formatearFecha(s.fecha)}</td>
        <td>${formatearHora(s.hora)}</td>
        <td>${TIPOS_SEGUIMIENTO[s.tipo]}</td>
        <td>${etiqueta(ESTADOS_SEGUIMIENTO[s.estado])}</td>
      </tr>`
    )
    .join('');

  return `
    <table>
      <tr><th>Fecha</th><th>Hora</th><th>Tipo</th><th>Estado</th></tr>
      ${filas}
    </table>
    <p class="nota">
      ${contar('realizado')} realizados, ${contar('pendiente')} pendientes y ${contar('vencido')} vencidos.
    </p>`;
};

export const nombreArchivoFicha = (animal) =>
  `Ficha_${animal.nombre.replace(/[^a-zA-Z0-9áéíóúñÁÉÍÓÚÑ]/g, '_')}_${fechaParaArchivo()}.pdf`;

export const htmlFicha = async (animal, seguimientos, generadoPor) => {
  const foto = await fotoEnBase64(animal.fotoUrl);
  const { adoptante } = animal;

  return documentoHtml('Ficha de seguimiento post-adopción', generadoPor, {
    estilos: `
      .animal { display: flex; align-items: center; margin-top: 20px; }
      .foto { width: 110px; height: 110px; border-radius: 12px; object-fit: cover; margin-right: 20px; }
      .nombre { font-size: 22px; font-weight: bold; margin: 0 0 8px; }
      .firmas { display: flex; justify-content: space-between; margin-top: 70px; }
      .firma { width: 40%; border-top: 1px solid ${COLORES.texto}; text-align: center; padding-top: 6px; }`,
    cuerpo: `
      <div class="animal">
        ${foto ? `<img class="foto" src="data:image/jpeg;base64,${foto}" />` : ''}
        <div>
          <p class="nombre">${escapar(animal.nombre)}</p>
          ${etiqueta(ESTADOS_CASO[animal.estadoCaso])}
        </div>
      </div>

      <h2>Datos del animal</h2>
      <table>
        ${filaDato('Especie y raza', `${ESPECIES[animal.especie]} · ${animal.raza}`)}
        ${filaDato('Edad', textoEdad(animal.edad))}
        ${filaDato('Sexo', SEXOS[animal.sexo])}
        ${filaDato('Estado de salud', animal.estadoSalud)}
        ${filaDato('Fecha de adopción', formatearFecha(animal.fechaAdopcion))}
      </table>

      ${
        adoptante
          ? `<h2>Adoptante</h2>
      <table>
        ${filaDato('Nombre', adoptante.nombre)}
        ${filaDato('DNI', adoptante.dni)}
        ${filaDato('Correo', adoptante.correo)}
        ${filaDato('Celular', adoptante.telefono)}
        ${filaDato('Dirección', adoptante.direccion)}
      </table>`
          : ''
      }

      <h2>Seguimientos</h2>
      ${tablaSeguimientos(seguimientos)}

      <div class="firmas">
        <div class="firma">Responsable del albergue</div>
        <div class="firma">Adoptante</div>
      </div>`,
  });
};
