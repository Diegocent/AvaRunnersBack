/**
 * Tipo de Equipo
 * Representa los equipos disponibles en el juego
 */
export enum TipoEquipo {
  ROJO = 'ROJO',
  BLANCO = 'BLANCO',
  AZUL = 'AZUL',
}

/**
 * Interfaz Usuario
 * Representa la entidad de usuario en la aplicación
 */
export interface Usuario {
  id: string;
  nombreUsuario: string;
  email: string;
  contrasenaHash: string;
  urlAvatar?: string | null;
  equipo: TipoEquipo | null;
  kmTotales: number;
  fechaCreacion: Date;
  fechaActualizacion: Date;
}

/**
 * Usuario público (sin contraseña) para respuestas
 */
export interface UsuarioPublico {
  id: string;
  nombreUsuario: string;
  email: string;
  urlAvatar?: string | null;
  equipo: TipoEquipo | null;
  kmTotales: number;
  fechaCreacion: Date;
}

/**
 * DTO para registro paso 1 (solo email, usuario, contraseña)
 */
export interface RegistrarPaso1Dto {
  nombreUsuario: string;
  email: string;
  contrasena: string;
  confirmarContrasena?: string;
}

/**
 * DTO para registro paso 2 (avatar)
 */
export interface RegistrarPaso2Dto {
  urlAvatar: string;
}

/**
 * DTO para registro paso 3 (selección de equipo por ID)
 */
export interface RegistrarPaso3Dto {
  equipoId: string;
}

/**
 * DTO para registro de usuario (legacy, un solo paso)
 * confirmarContrasena es opcional; si se envía, debe coincidir con contrasena.
 * equipoId: ID del equipo tal como está en la base de datos (obtenerlo de GET /equipos o GET /equipos/para-registro).
 * equipo: opcional, solo uso interno al llamar a crear() con el tipo ya resuelto.
 */
export interface RegistrarUsuarioDto {
  nombreUsuario: string;
  email: string;
  contrasena: string;
  confirmarContrasena?: string;
  /** ID del equipo en la base de datos (el mismo que devuelve GET /equipos o GET /equipos/para-registro) */
  equipoId: string;
  /** Solo uso interno (el servicio lo rellena al resolver el equipo por equipoId) */
  equipo?: TipoEquipo;
}

/**
 * DTO para inicio de sesión
 */
export interface IniciarSesionDto {
  email: string;
  contrasena: string;
}

/**
 * Respuesta de autenticación con tokens
 */
export interface RespuestaAuth {
  tokenAcceso: string;
  refreshToken: string;
  usuario: UsuarioPublico;
}

/**
 * DTO para refrescar token
 */
export interface RefrescarTokenDto {
  refreshToken: string;
}

/**
 * Estadísticas del usuario para /auth/me
 */
export interface EstadisticasUsuario {
  id: string;
  nombreUsuario: string;
  email: string;
  urlAvatar?: string | null;
  equipo: TipoEquipo | null;
  kmTotales: number;
  territoriosControlados: number;
  ranking: number;
}

/**
 * DTO para crear usuario (compatibilidad legacy)
 */
export interface CrearUsuarioDto {
  nombre: string;
  email: string;
}

/**
 * DTO para actualizar usuario (compatibilidad legacy)
 */
export interface ActualizarUsuarioDto {
  nombre?: string;
  email?: string;
}

