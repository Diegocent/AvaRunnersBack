/**
 * Controlador de desafíos VS: crear, listar y completar desafíos.
 */
import { Request, Response, NextFunction } from 'express';
import { DesafioVsServicio } from '../services/DesafioVsServicio';
import { AuthRequest } from '../middlewares/authMiddleware';
import { TipoEquipo } from '../models/Usuario';

export class DesafioVsControlador {
  constructor(private desafioVsServicio: DesafioVsServicio) {}

  crearDesafio = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ estado: 'error', mensaje: 'No autenticado' });
      }

      const desafio = await this.desafioVsServicio.crearDesafio(req.user.usuarioId, req.body);
      res.status(201).json({ estado: 'exito', datos: desafio });
    } catch (error) {
      next(error);
    }
  };

  completarDesafio = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ estado: 'error', mensaje: 'No autenticado' });
      }
      const equipo = req.user.equipo;
      if (!equipo) {
        return res.status(400).json({ estado: 'error', mensaje: 'Debes elegir un equipo para completar desafíos' });
      }

      const desafio = await this.desafioVsServicio.completarDesafio(
        req.params.id,
        req.user.usuarioId,
        equipo as TipoEquipo,
        req.body
      );
      res.json({ estado: 'exito', datos: desafio });
    } catch (error) {
      next(error);
    }
  };

  obtenerMisDesafios = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ estado: 'error', mensaje: 'No autenticado' });
      }

      const desafios = await this.desafioVsServicio.obtenerMisDesafios(req.user.usuarioId);
      res.json({ estado: 'exito', datos: desafios });
    } catch (error) {
      next(error);
    }
  };

  obtenerDesafiosPendientes = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ estado: 'error', mensaje: 'No autenticado' });
      }

      const desafios = await this.desafioVsServicio.obtenerDesafiosPendientes(req.user.usuarioId);
      res.json({ estado: 'exito', datos: desafios });
    } catch (error) {
      next(error);
    }
  };
}

