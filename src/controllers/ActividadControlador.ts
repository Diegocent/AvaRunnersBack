/**
 * Controlador de actividades: crear actividad (km) y actualizar usuario/equipo/territorio.
 */
import { Request, Response, NextFunction } from 'express';
import { ActividadServicio } from '../services/ActividadServicio';
import { AuthRequest } from '../middlewares/authMiddleware';
import { TipoEquipo } from '../models/Usuario';

export class ActividadControlador {
  constructor(private actividadServicio: ActividadServicio) {}

  crear = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ estado: 'error', mensaje: 'No autenticado' });
      }
      const equipo = req.user.equipo;
      if (!equipo) {
        return res.status(400).json({ estado: 'error', mensaje: 'Debes elegir un equipo antes de registrar actividades' });
      }

      const actividad = await this.actividadServicio.crearActividad(
        req.user.usuarioId,
        equipo as TipoEquipo,
        req.body
      );
      res.status(201).json({ estado: 'exito', datos: actividad });
    } catch (error) {
      next(error);
    }
  };

  obtenerMisActividades = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ estado: 'error', mensaje: 'No autenticado' });
      }

      const actividades = await this.actividadServicio.obtenerMisActividades(req.user.usuarioId);
      res.json({ estado: 'exito', datos: actividades });
    } catch (error) {
      next(error);
    }
  };

  obtenerTodos = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const actividades = await this.actividadServicio.obtenerTodasLasActividades();
      res.json({ estado: 'exito', datos: actividades });
    } catch (error) {
      next(error);
    }
  };
}

