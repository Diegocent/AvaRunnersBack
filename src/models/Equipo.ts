import { TipoEquipo } from './Usuario';

/**
 * Interfaz Equipo
 * Representa un equipo en el juego
 */
export interface Equipo {
  id: string;
  nombre: string;
  descripcion?: string;
  tipo: TipoEquipo;
  color: string; // color hexadecimal
  kmTotales: number;
  territoriosControlados: number;
  cantidadMiembros: number;
  fechaCreacion: Date;
}

/**
 * Estadísticas del equipo para rankings
 */
export interface EstadisticasEquipo {
  id: string;
  nombre: string;
  tipo: TipoEquipo;
  color: string;
  kmTotales: number;
  territoriosControlados: number;
  cantidadMiembros: number;
}

/**
 * Equipo con porcentaje de usuarios para pantalla de registro
 */
export interface EquipoParaRegistro {
  id: string;
  nombre: string;
  descripcion: string | null;
  porcentajeUsuarios: number;
}

