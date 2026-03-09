/**
 * Servicio de autenticación y registro.
 * - Registro legacy (un paso con equipoId) y registro en 3 pasos (paso1 → paso2 avatar → paso3 equipo).
 * - Login devuelve access token + refresh token; refrescarToken rotación de tokens.
 * - Tokens JWT; refresh en blacklist al rotar o cerrar sesión.
 */
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { IAuthRepositorio } from '../repositories/AuthRepositorio';
import { IEquipoRepositorio } from '../repositories/EquipoRepositorio';
import { ITerritorioRepositorio } from '../repositories/TerritorioRepositorio';
import {
  TipoEquipo,
  RegistrarUsuarioDto,
  RegistrarPaso1Dto,
  RegistrarPaso2Dto,
  RegistrarPaso3Dto,
  IniciarSesionDto,
  RefrescarTokenDto,
  RespuestaAuth,
  UsuarioPublico,
  EstadisticasUsuario,
} from '../models/Usuario';
import { AppError } from '../middlewares/errorHandler';
import { env } from '../config/env';
import { JwtPayload } from '../middlewares/authMiddleware';
import { tokenInvalidado, invalidarToken } from '../lib/tokenBlacklist';

export class AuthServicio {
  constructor(
    private authRepositorio: IAuthRepositorio,
    private equipoRepositorio: IEquipoRepositorio,
    private territorioRepositorio: ITerritorioRepositorio
  ) {}

  /** Registro en un solo paso: requiere equipoId (ID del equipo en BD). */
  async registrar(datos: RegistrarUsuarioDto): Promise<RespuestaAuth> {
    if (datos.confirmarContrasena !== undefined && datos.contrasena !== datos.confirmarContrasena) {
      throw new AppError('Las contraseñas no coinciden', 400);
    }

    const emailExistente = await this.authRepositorio.buscarPorEmail(datos.email);
    if (emailExistente) throw new AppError('El email ya está registrado', 400);

    const nombreExistente = await this.authRepositorio.buscarPorNombreUsuario(datos.nombreUsuario);
    if (nombreExistente) throw new AppError('El nombre de usuario ya está en uso', 400);

    if (!datos.equipoId?.trim()) {
      throw new AppError('equipoId es requerido. Obtén los IDs de GET /equipos o GET /equipos/para-registro', 400);
    }
    const equipo = await this.equipoRepositorio.buscarPorId(datos.equipoId.trim());
    if (!equipo) {
      throw new AppError('Equipo no encontrado. Verifica que el equipo exista en la base de datos (ejecuta el seed si aplica).', 400);
    }

    const contrasenaHash = await bcrypt.hash(datos.contrasena, env.bcryptSaltRounds);
    const datosCrear = { ...datos, equipoId: equipo.id, equipo: equipo.tipo };
    const usuario = await this.authRepositorio.crear(datosCrear, contrasenaHash);

    await this.equipoRepositorio.incrementarCantidadMiembros(equipo.id);

    const tokenAcceso = this.generarToken(usuario.id, usuario.email, usuario.equipo);
    const refreshToken = this.generarRefreshToken(usuario.id);

    return {
      tokenAcceso,
      refreshToken,
      usuario: this.aUsuarioPublico(usuario),
    };
  }

  /** Login: valida credenciales y devuelve access + refresh token. */
  async iniciarSesion(datos: IniciarSesionDto): Promise<RespuestaAuth> {
    const usuario = await this.authRepositorio.buscarPorEmail(datos.email);
    if (!usuario) throw new AppError('Email o contraseña inválidos', 401);

    const contrasenaValida = await bcrypt.compare(datos.contrasena, usuario.contrasenaHash);
    if (!contrasenaValida) throw new AppError('Email o contraseña inválidos', 401);

    const tokenAcceso = this.generarToken(usuario.id, usuario.email, usuario.equipo);
    const refreshToken = this.generarRefreshToken(usuario.id);

    return { tokenAcceso, refreshToken, usuario: this.aUsuarioPublico(usuario) };
  }

  /** Refresca tokens: valida refreshToken, lo invalida (rotación) y emite nuevos. */
  async refrescarToken(datos: RefrescarTokenDto): Promise<RespuestaAuth> {
    const { refreshToken } = datos;
    if (!refreshToken?.trim()) throw new AppError('Refresh token requerido', 400);
    if (tokenInvalidado(refreshToken)) throw new AppError('Refresh token inválido o expirado', 401);

    try {
      const decoded = jwt.verify(refreshToken, env.jwtRefreshSecret) as { usuarioId: string };
      const usuario = await this.authRepositorio.buscarPorId(decoded.usuarioId);
      if (!usuario) throw new AppError('Usuario no encontrado', 401);

      invalidarToken(refreshToken);

      const nuevoTokenAcceso = this.generarToken(usuario.id, usuario.email, usuario.equipo);
      const nuevoRefreshToken = this.generarRefreshToken(usuario.id);

      return {
        tokenAcceso: nuevoTokenAcceso,
        refreshToken: nuevoRefreshToken,
        usuario: this.aUsuarioPublico(usuario),
      };
    } catch (err) {
      if (err instanceof jwt.JsonWebTokenError || err instanceof jwt.TokenExpiredError) {
        throw new AppError('Refresh token inválido o expirado', 401);
      }
      throw err;
    }
  }

  /** Registro paso 1: crea usuario solo con email, usuario y contraseña; devuelve tokens. */
  async registrarPaso1(datos: RegistrarPaso1Dto): Promise<RespuestaAuth> {
    if (datos.confirmarContrasena !== undefined && datos.contrasena !== datos.confirmarContrasena) {
      throw new AppError('Las contraseñas no coinciden', 400);
    }
    const emailExistente = await this.authRepositorio.buscarPorEmail(datos.email);
    if (emailExistente) throw new AppError('El email ya está registrado', 400);
    const nombreExistente = await this.authRepositorio.buscarPorNombreUsuario(datos.nombreUsuario);
    if (nombreExistente) throw new AppError('El nombre de usuario ya está en uso', 400);

    const contrasenaHash = await bcrypt.hash(datos.contrasena, env.bcryptSaltRounds);
    const usuario = await this.authRepositorio.crearPaso1(datos, contrasenaHash);

    const tokenAcceso = this.generarToken(usuario.id, usuario.email, usuario.equipo);
    const refreshToken = this.generarRefreshToken(usuario.id);

    return { tokenAcceso, refreshToken, usuario: this.aUsuarioPublico(usuario) };
  }

  /** Registro paso 2: actualiza urlAvatar del usuario autenticado. */
  async registrarPaso2(usuarioId: string, datos: RegistrarPaso2Dto): Promise<UsuarioPublico> {
    const usuario = await this.authRepositorio.actualizarAvatar(usuarioId, datos.urlAvatar);
    if (!usuario) throw new AppError('Usuario no encontrado', 404);
    return this.aUsuarioPublico(usuario);
  }

  /** Registro paso 3: asigna equipo por ID y aumenta cantidadMiembros del equipo. */
  async registrarPaso3(usuarioId: string, datos: RegistrarPaso3Dto): Promise<UsuarioPublico> {
    const equipo = await this.equipoRepositorio.buscarPorId(datos.equipoId);
    if (!equipo) throw new AppError('Equipo no encontrado', 400);

    const usuario = await this.authRepositorio.actualizarEquipo(usuarioId, datos.equipoId, equipo.tipo);
    if (!usuario) throw new AppError('Usuario no encontrado', 404);

    await this.equipoRepositorio.incrementarCantidadMiembros(datos.equipoId);
    return this.aUsuarioPublico(usuario);
  }

  /** Perfil del usuario: datos + territorios controlados + ranking. */
  async obtenerMiPerfil(usuarioId: string): Promise<EstadisticasUsuario> {
    const usuario = await this.authRepositorio.buscarPorId(usuarioId);
    if (!usuario) throw new AppError('Usuario no encontrado', 404);

    const territorios = await this.territorioRepositorio.obtenerControladosPorUsuario(usuarioId);
    const ranking = await this.authRepositorio.obtenerRankingUsuario(usuarioId);

    return {
      id: usuario.id,
      nombreUsuario: usuario.nombreUsuario,
      email: usuario.email,
      urlAvatar: usuario.urlAvatar ?? undefined,
      equipo: usuario.equipo,
      kmTotales: usuario.kmTotales,
      territoriosControlados: territorios.length,
      ranking,
    };
  }

  private generarToken(usuarioId: string, email: string, equipo: TipoEquipo | null): string {
    const payload: JwtPayload = { usuarioId, email, equipo: equipo as any };
    return jwt.sign(payload, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn as string,
    } as jwt.SignOptions);
  }

  private generarRefreshToken(usuarioId: string): string {
    return jwt.sign(
      { usuarioId },
      env.jwtRefreshSecret,
      { expiresIn: env.jwtRefreshExpiresIn as string } as jwt.SignOptions
    );
  }

  private aUsuarioPublico(usuario: { id: string; nombreUsuario: string; email: string; urlAvatar?: string | null; equipo: TipoEquipo | null; kmTotales: number; fechaCreacion: Date }): UsuarioPublico {
    return {
      id: usuario.id,
      nombreUsuario: usuario.nombreUsuario,
      email: usuario.email,
      urlAvatar: usuario.urlAvatar,
      equipo: usuario.equipo,
      kmTotales: usuario.kmTotales,
      fechaCreacion: usuario.fechaCreacion,
    };
  }
}
