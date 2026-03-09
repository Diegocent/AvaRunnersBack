/**
 * Estado del Desafío VS
 */
export enum EstadoDesafioVs {
  PENDIENTE = 'PENDIENTE',
  EN_PROGRESO = 'EN_PROGRESO',
  COMPLETADO = 'COMPLETADO',
  CANCELADO = 'CANCELADO',
}

/**
 * Interfaz DesafioVs
 * Representa un desafío jugador vs jugador
 */
export interface DesafioVs {
  id: string;
  retadorId: string;
  oponenteId: string;
  territorioId: string;
  distanciaRequerida: number;
  distanciaRetador: number | null;
  distanciaOponente: number | null;
  ganadorId: string | null;
  estado: EstadoDesafioVs;
  fechaCreacion: Date;
  fechaCompletado: Date | null;
}

/**
 * DTO para crear un desafío VS
 */
export interface CrearDesafioVsDto {
  oponenteId: string;
  territorioId: string;
  distanciaRequerida: number;
}

/**
 * DTO para completar un desafío VS
 */
export interface CompletarDesafioVsDto {
  distanciaKm: number;
}

/**
 * Respuesta de desafío VS con detalles de usuarios
 */
export interface RespuestaDesafioVs {
  id: string;
  retador: {
    id: string;
    nombreUsuario: string;
    equipo: string;
    distancia: number | null;
  };
  oponente: {
    id: string;
    nombreUsuario: string;
    equipo: string;
    distancia: number | null;
  };
  territorio: {
    id: string;
    nombre: string;
  };
  distanciaRequerida: number;
  ganadorId: string | null;
  nombreGanador: string | null;
  estado: EstadoDesafioVs;
  fechaCreacion: Date;
  fechaCompletado: Date | null;
}

