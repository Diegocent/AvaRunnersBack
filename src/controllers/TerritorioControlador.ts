/**
 * Controlador de territorios: listado, conquista y estado por usuario.
 */
import { Request, Response, NextFunction } from 'express';
import { TerritorioServicio } from '../services/TerritorioServicio';
import { AuthRequest } from '../middlewares/authMiddleware';
import { TipoEquipo } from '../models/Usuario';

export class TerritorioControlador {
  constructor(private territorioServicio: TerritorioServicio) {}

  obtenerTodos = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const territorios = await this.territorioServicio.obtenerTodosLosTerritorios();
      res.json({ estado: 'exito', datos: territorios });
    } catch (error) {
      next(error);
    }
  };

  obtenerUno = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const territorio = await this.territorioServicio.obtenerTerritorioPorId(req.params.id);
      res.json({ estado: 'exito', datos: territorio });
    } catch (error) {
      next(error);
    }
  };

  obtenerEstado = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const estado = await this.territorioServicio.obtenerEstadoTerritorio(req.params.id);
      res.json({ estado: 'exito', datos: estado });
    } catch (error) {
      next(error);
    }
  };

  conquistar = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ estado: 'error', mensaje: 'No autenticado' });
      }
      const equipo = req.user.equipo;
      if (!equipo) {
        return res.status(400).json({ estado: 'error', mensaje: 'Debes elegir un equipo antes de conquistar territorios' });
      }

      const territorio = await this.territorioServicio.conquistarTerritorio(
        req.params.id,
        req.user.usuarioId,
        equipo as TipoEquipo,
        req.body
      );
      res.json({ estado: 'exito', datos: territorio });
    } catch (error) {
      next(error);
    }
  };

  crear = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const territorio = await this.territorioServicio.crearTerritorio(req.body);
      res.status(201).json({ estado: 'exito', datos: territorio });
    } catch (error) {
      next(error);
    }
  };
}

