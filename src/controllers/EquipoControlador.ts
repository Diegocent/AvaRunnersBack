/**
 * Controlador de equipos: listado, por ID y lista para registro.
 */
import { Request, Response, NextFunction } from 'express';
import { EquipoServicio } from '../services/EquipoServicio';

export class EquipoControlador {
  constructor(private equipoServicio: EquipoServicio) {}

  obtenerTodos = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const equipos = await this.equipoServicio.obtenerTodosLosEquipos();
      res.json({ estado: 'exito', datos: equipos });
    } catch (error) {
      next(error);
    }
  };

  obtenerUno = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const equipo = await this.equipoServicio.obtenerEquipoPorId(req.params.id);
      res.json({ estado: 'exito', datos: equipo });
    } catch (error) {
      next(error);
    }
  };

  obtenerEstadisticas = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const estadisticas = await this.equipoServicio.obtenerEstadisticasEquipos();
      res.json({ estado: 'exito', datos: estadisticas });
    } catch (error) {
      next(error);
    }
  };

  obtenerEquiposParaRegistro = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const equipos = await this.equipoServicio.obtenerEquiposParaRegistro();
      res.json({ estado: 'exito', datos: equipos });
    } catch (error) {
      next(error);
    }
  };
}

