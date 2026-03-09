/**
 * Controlador de autenticación: registro (legacy y 3 pasos), login, refresh y perfil.
 */
import { Request, Response, NextFunction } from 'express';
import { AuthServicio } from '../services/AuthServicio';
import { AuthRequest } from '../middlewares/authMiddleware';
import { invalidarToken } from '../lib/tokenBlacklist';

export class AuthControlador {
  constructor(private authServicio: AuthServicio) {}

  registrar = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resultado = await this.authServicio.registrar(req.body);
      res.status(201).json({ estado: 'exito', datos: resultado });
    } catch (error) {
      next(error);
    }
  };

  iniciarSesion = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resultado = await this.authServicio.iniciarSesion(req.body);
      res.json({ estado: 'exito', datos: resultado });
    } catch (error) {
      next(error);
    }
  };

  refrescarToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resultado = await this.authServicio.refrescarToken(req.body);
      res.json({ estado: 'exito', datos: resultado });
    } catch (error) {
      next(error);
    }
  };

  registrarPaso1 = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const resultado = await this.authServicio.registrarPaso1(req.body);
      res.status(201).json({ estado: 'exito', datos: resultado });
    } catch (error) {
      next(error);
    }
  };

  registrarPaso2 = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ estado: 'error', mensaje: 'No autenticado' });
      }
      const resultado = await this.authServicio.registrarPaso2(req.user.usuarioId, req.body);
      res.json({ estado: 'exito', datos: resultado });
    } catch (error) {
      next(error);
    }
  };

  registrarPaso3 = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ estado: 'error', mensaje: 'No autenticado' });
      }
      const resultado = await this.authServicio.registrarPaso3(req.user.usuarioId, req.body);
      res.json({ estado: 'exito', datos: resultado });
    } catch (error) {
      next(error);
    }
  };

  cerrarSesion = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (authHeader?.startsWith('Bearer ')) {
        invalidarToken(authHeader.slice(7));
      }
      const body = req.body as { refreshToken?: string };
      if (body?.refreshToken?.trim()) {
        invalidarToken(body.refreshToken.trim());
      }
      res.json({ estado: 'exito', mensaje: 'Sesión cerrada exitosamente' });
    } catch (error) {
      next(error);
    }
  };

  obtenerMiPerfil = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ estado: 'error', mensaje: 'No autenticado' });
      }
      const resultado = await this.authServicio.obtenerMiPerfil(req.user.usuarioId);
      res.json({ estado: 'exito', datos: resultado });
    } catch (error) {
      next(error);
    }
  };
}

