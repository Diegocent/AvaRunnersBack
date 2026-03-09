/**
 * Servicio de rankings: usuarios, equipos y por periodo (semanal/mensual).
 */
import { IRankingRepositorio } from '../repositories/RankingRepositorio';
import { EntradaRankingUsuario, EntradaRankingEquipo, EntradaRankingPeriodo, RespuestaRanking } from '../models/Ranking';

export class RankingServicio {
  constructor(private rankingRepositorio: IRankingRepositorio) {}

  async obtenerRankingUsuarios(limite?: number): Promise<RespuestaRanking<EntradaRankingUsuario>> {
    const rankings = await this.rankingRepositorio.obtenerRankingUsuarios(limite);
    return { rankings };
  }

  async obtenerRankingEquipos(): Promise<RespuestaRanking<EntradaRankingEquipo>> {
    const rankings = await this.rankingRepositorio.obtenerRankingEquipos();
    return { rankings };
  }

  async obtenerRankingSemanal(limite?: number): Promise<RespuestaRanking<EntradaRankingPeriodo>> {
    const ahora = new Date();
    const inicioSemana = new Date(ahora);
    inicioSemana.setDate(ahora.getDate() - ahora.getDay());
    inicioSemana.setHours(0, 0, 0, 0);

    const rankings = await this.rankingRepositorio.obtenerRankingSemanal(limite);
    return {
      periodo: 'semanal',
      fechaInicio: inicioSemana,
      fechaFin: ahora,
      rankings,
    };
  }

  async obtenerRankingMensual(limite?: number): Promise<RespuestaRanking<EntradaRankingPeriodo>> {
    const ahora = new Date();
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);

    const rankings = await this.rankingRepositorio.obtenerRankingMensual(limite);
    return {
      periodo: 'mensual',
      fechaInicio: inicioMes,
      fechaFin: ahora,
      rankings,
    };
  }
}

