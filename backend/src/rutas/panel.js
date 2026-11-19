import { Router } from 'express';
import { contarAnimalesPor } from '../datos/animales.js';
import { conEstado, listarSeguimientos } from '../datos/seguimientos.js';
import { ROLES, contarUsuariosInactivos, contarUsuariosPorRol } from '../datos/usuarios.js';
import { verificarToken, soloAdministrador } from '../middlewares/auth.js';

const router = Router();

const sumar = (totales) => Object.values(totales).reduce((suma, valor) => suma + valor, 0);

// GET /api/panel/indicadores (solo administradores)
// Devuelve los totales que se muestran en el panel de reportes
router.get('/indicadores', verificarToken, soloAdministrador, (req, res) => {
  const porEstado = contarAnimalesPor('estadoCaso');
  const porEspecie = contarAnimalesPor('especie');

  // El estado del seguimiento se calcula al momento, por eso se cuenta aquí y no en la consulta
  const seguimientos = listarSeguimientos().map(conEstado);
  const contarSeguimientos = (estado) => seguimientos.filter((s) => s.estado === estado).length;

  res.json({
    casos: {
      total: sumar(porEstado),
      activos: porEstado.activo ?? 0,
      cerrados: porEstado.cerrado ?? 0,
      devolucion: porEstado.devolucion ?? 0,
      perros: porEspecie.perro ?? 0,
      gatos: porEspecie.gato ?? 0,
    },
    seguimientos: {
      total: seguimientos.length,
      pendientes: contarSeguimientos('pendiente'),
      vencidos: contarSeguimientos('vencido'),
      realizados: contarSeguimientos('realizado'),
    },
    usuarios: {
      administradores: contarUsuariosPorRol(ROLES.ADMINISTRADOR),
      adoptantes: contarUsuariosPorRol(ROLES.ADOPTANTE),
      inactivos: contarUsuariosInactivos(),
    },
  });
});

export default router;
