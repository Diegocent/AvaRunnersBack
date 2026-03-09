/**
 * Estado del Territorio
 */
export enum EstadoTerritorio {
  LIBRE = 'LIBRE',
  CONTROLADO = 'CONTROLADO',
  BLOQUEADO = 'BLOQUEADO',
}

/**
 * GeoJSON para geometría del territorio
 */
export interface GeometriaGeoJson {
  tipo: 'Point' | 'Polygon' | 'MultiPolygon';
  coordenadas: number[] | number[][] | number[][][];
}

/**
 * Interfaz Territorio
 * Representa un territorio en el mapa del juego
 */
export interface Territorio {
  id: string;
  nombre: string;
  descripcion?: string;
  geometria: GeometriaGeoJson;
  estado: EstadoTerritorio;
  controladoPor: string | null; // equipoId
  ultimaConquistaEn: Date | null;
  ultimoConquistadorId: string | null; // usuarioId
  fechaCreacion: Date;
  fechaActualizacion: Date;
}

/**
 * Territorio con información del equipo para respuestas
 */
export interface TerritorioConEquipo extends Territorio {
  nombreEquipo?: string;
  colorEquipo?: string;
}

/**
 * DTO para conquistar un territorio
 */
export interface ConquistarTerritorioDto {
  distanciaKm: number;
}

/**
 * Respuesta de estado del territorio
 */
export interface RespuestaEstadoTerritorio {
  id: string;
  nombre: string;
  estado: EstadoTerritorio;
  controladoPor: string | null;
  nombreEquipo: string | null;
  colorEquipo: string | null;
  ultimaConquistaEn: Date | null;
}

/**
 * DTO para crear un territorio (admin)
 */
export interface CrearTerritorioDto {
  nombre: string;
  descripcion?: string;
  geometria: GeometriaGeoJson;
}

