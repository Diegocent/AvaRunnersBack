/**
 * Controlador de rankings: usuarios, equipos y por periodo.
 */
import { Request, Response, NextFunction } from 'express';
import { RankingServicio } from '../services/RankingServicio';

export class RankingControlador {
  constructor(private rankingServicio: RankingServicio) {}

  obtenerRankingUsuarios = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const limite = req.query.limite ? parseInt(req.query.limite as string) : undefined;
      const ranking = await this.rankingServicio.obtenerRankingUsuarios(limite);
      res.json({ estado: 'exito', datos: ranking });
    } catch (error) {
      next(error);
    }
  };

  obtenerRankingEquipos = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ranking = await this.rankingServicio.obtenerRankingEquipos();
      res.json({ estado: 'exito', datos: ranking });
    } catch (error) {
      next(error);
    }
  };

  obtenerRankingSemanal = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const limite = req.query.limite ? parseInt(req.query.limite as string) : undefined;
      const ranking = await this.rankingServicio.obtenerRankingSemanal(limite);
      res.json({ estado: 'exito', datos: ranking });
    } catch (error) {
      next(error);
    }
  };

  obtenerRankingMensual = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const limite = req.query.limite ? parseInt(req.query.limite as string) : undefined;
      const ranking = await this.rankingServicio.obtenerRankingMensual(limite);
      res.json({ estado: 'exito', datos: ranking });
    } catch (error) {
      next(error);
    }
  };
}

