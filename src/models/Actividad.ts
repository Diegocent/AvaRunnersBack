/**
 * Interfaz Actividad
 * Representa un registro de actividad física
 */
export interface Actividad {
  id: string;
  usuarioId: string;
  territorioId: string | null;
  distanciaKm: number;
  intentoConquista: boolean;
  conquistaExitosa: boolean;
  fechaCreacion: Date;
}

/**
 * DTO para crear una actividad
 */
export interface CrearActividadDto {
  distanciaKm: number;
  territorioId?: string;
}

/**
 * Respuesta de actividad con información del usuario
 */
export interface RespuestaActividad {
  id: string;
  usuarioId: string;
  nombreUsuario: string;
  territorioId: string | null;
  nombreTerritorio: string | null;
  distanciaKm: number;
  intentoConquista: boolean;
  conquistaExitosa: boolean;
  fechaCreacion: Date;
}

