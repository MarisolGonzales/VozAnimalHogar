import { ESTADOS_CASO } from '../constants/animales';
import { ESTADOS_SEGUIMIENTO } from '../constants/seguimientos';
import { documentoHtml, etiqueta, fechaParaArchivo } from './pdf';

const porcentaje = (parte, total) => (total > 0 ? `${Math.round((parte * 100) / total)} %` : '—');

const fila = (nombre, valor, total) => `
  <tr>
    <td>${nombre}</td>
    <td class="numero">${valor}</td>
    <td class="numero">${total === undefined ? '' : porcentaje(valor, total)}</td>
  </tr>`;

const filaTotal = (total) =>
  `<tr class="total"><td>Total</td><td class="numero">${total}</td><td></td></tr>`;

const tabla = (titulo, filas) => `
  <h2>${titulo}</h2>
  <table>
    <tr><th>Indicador</th><th class="numero">Cantidad</th><th class="numero">Porcentaje</th></tr>
    ${filas}
  </table>`;

export const nombreArchivoReporte = () => `Reporte_VozAnimalHogar_${fechaParaArchivo()}.pdf`;

export const htmlReporte = ({ casos, seguimientos, usuarios }, generadoPor) =>
  documentoHtml('Reporte de seguimiento post-adopción', generadoPor, {
    cuerpo: `
      ${tabla(
        'Casos de adopción',
        fila(etiqueta(ESTADOS_CASO.activo), casos.activos, casos.total) +
          fila(etiqueta(ESTADOS_CASO.cerrado), casos.cerrados, casos.total) +
          fila(etiqueta(ESTADOS_CASO.devolucion), casos.devolucion, casos.total) +
          filaTotal(casos.total)
      )}
      <p class="nota">${casos.perros} perros y ${casos.gatos} gatos registrados.</p>

      ${tabla(
        'Seguimientos',
        fila(etiqueta(ESTADOS_SEGUIMIENTO.pendiente), seguimientos.pendientes, seguimientos.total) +
          fila(etiqueta(ESTADOS_SEGUIMIENTO.vencido), seguimientos.vencidos, seguimientos.total) +
          fila(etiqueta(ESTADOS_SEGUIMIENTO.realizado), seguimientos.realizados, seguimientos.total) +
          filaTotal(seguimientos.total)
      )}

      ${tabla(
        'Usuarios',
        fila('Adoptantes', usuarios.adoptantes) +
          fila('Administradores', usuarios.administradores) +
          fila('Cuentas desactivadas', usuarios.inactivos)
      )}`,
  });
