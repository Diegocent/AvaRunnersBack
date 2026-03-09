import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from './errorHandler';
import { TipoEquipo } from '../models/Usuario';
import { tokenInvalidado } from '../lib/tokenBlacklist';

/**
 * Payload del JWT
 */
export interface JwtPayload {
  usuarioId: string;
  email: string;
  equipo?: TipoEquipo | null;
}

/**
 * Request extendido con información del usuario
 */
export interface AuthRequest extends Request {
  user?: JwtPayload;
}

/**
 * Middleware para verificar token JWT
 * Extrae la información del usuario del token y la adjunta al request
 */
export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Token no proporcionado. El header de autorización debe ser: Bearer <token>', 401);
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      throw new AppError('Formato de token inválido', 401);
    }

    if (tokenInvalidado(token)) {
      throw new AppError('Token inválido o sesión cerrada', 401);
    }

    const decoded = jwt.verify(token, env.jwtSecret) as JwtPayload;
    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError('Token inválido', 401));
    } else if (error instanceof jwt.TokenExpiredError) {
      next(new AppError('El token ha expirado', 401));
    } else {
      next(error);
    }
  }
};

/**
 * Middleware de autenticación opcional - no falla si no hay token
 */
export const authMiddlewareOpcional = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      if (token) {
        const decoded = jwt.verify(token, env.jwtSecret) as JwtPayload;
        req.user = decoded;
      }
    }
    next();
  } catch {
    next();
  }
};
