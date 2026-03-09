import { TipoEquipo } from './Usuario';

/**
 * Entrada de Ranking de Usuario
 */
export interface EntradaRankingUsuario {
  posicion: number;
  usuarioId: string;
  nombreUsuario: string;
  equipo: TipoEquipo | null;
  kmTotales: number;
  territoriosControlados: number;
}

/**
 * Entrada de Ranking de Equipo
 */
export interface EntradaRankingEquipo {
  posicion: number;
  equipoId: string;
  nombreEquipo: string;
  tipoEquipo: TipoEquipo;
  color: string;
  kmTotales: number;
  territoriosControlados: number;
  cantidadMiembros: number;
}

/**
 * Entrada de Ranking por Período (semanal/mensual)
 */
export interface EntradaRankingPeriodo {
  posicion: number;
  usuarioId: string;
  nombreUsuario: string;
  equipo: TipoEquipo | null;
  kmPeriodo: number;
  cantidadActividades: number;
}

/**
 * Respuesta de Ranking
 */
export interface RespuestaRanking<T> {
  periodo?: string;
  fechaInicio?: Date;
  fechaFin?: Date;
  rankings: T[];
}
