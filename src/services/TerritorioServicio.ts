/**
 * Servicio de territorios: listado, conquista por km y estado por usuario.
 */
import { ITerritorioRepositorio } from '../repositories/TerritorioRepositorio';
import { IEquipoRepositorio } from '../repositories/EquipoRepositorio';
import { IAuthRepositorio } from '../repositories/AuthRepositorio';
import { Territorio, TerritorioConEquipo, RespuestaEstadoTerritorio, ConquistarTerritorioDto, CrearTerritorioDto } from '../models/Territorio';
import { TipoEquipo } from '../models/Usuario';
import { AppError } from '../middlewares/errorHandler';

export class TerritorioServicio {
  constructor(
    private territorioRepositorio: ITerritorioRepositorio,
    private equipoRepositorio: IEquipoRepositorio,
    private authRepositorio: IAuthRepositorio
  ) {}

  async obtenerTodosLosTerritorios(): Promise<TerritorioConEquipo[]> {
    const territorios = await this.territorioRepositorio.obtenerTodos();
    const equipos = await this.equipoRepositorio.obtenerTodos();

    return territorios.map(territorio => {
      const equipo = equipos.find(e => e.id === territorio.controladoPor);
      return {
        ...territorio,
        nombreEquipo: equipo?.nombre,
        colorEquipo: equipo?.color,
      };
    });
  }

  async obtenerTerritorioPorId(id: string): Promise<TerritorioConEquipo> {
    const territorio = await this.territorioRepositorio.buscarPorId(id);
    if (!territorio) {
      throw new AppError('Territorio no encontrado', 404);
    }

    if (territorio.controladoPor) {
      const equipo = await this.equipoRepositorio.buscarPorId(territorio.controladoPor);
      return {
        ...territorio,
        nombreEquipo: equipo?.nombre,
        colorEquipo: equipo?.color,
      };
    }

    return territorio;
  }

  async obtenerEstadoTerritorio(id: string): Promise<RespuestaEstadoTerritorio> {
    const territorio = await this.territorioRepositorio.buscarPorId(id);
    if (!territorio) {
      throw new AppError('Territorio no encontrado', 404);
    }

    let nombreEquipo: string | null = null;
    let colorEquipo: string | null = null;

    if (territorio.controladoPor) {
      const equipo = await this.equipoRepositorio.buscarPorId(territorio.controladoPor);
      nombreEquipo = equipo?.nombre || null;
      colorEquipo = equipo?.color || null;
    }

    return {
      id: territorio.id,
      nombre: territorio.nombre,
      estado: territorio.estado,
      controladoPor: territorio.controladoPor,
      nombreEquipo,
      colorEquipo,
      ultimaConquistaEn: territorio.ultimaConquistaEn,
    };
  }

  async conquistarTerritorio(
    territorioId: string,
    usuarioId: string,
    equipoUsuario: TipoEquipo,
    datos: ConquistarTerritorioDto
  ): Promise<TerritorioConEquipo> {
    // Validar distancia
    if (datos.distanciaKm < 1) {
      throw new AppError('Se requiere una distancia mínima de 1km para conquistar un territorio', 400);
    }

    // Obtener territorio
    const territorio = await this.territorioRepositorio.buscarPorId(territorioId);
    if (!territorio) {
      throw new AppError('Territorio no encontrado', 404);
    }

    // Obtener equipo del usuario
    const equipo = await this.equipoRepositorio.buscarPorTipo(equipoUsuario);
    if (!equipo) {
      throw new AppError('Equipo del usuario no encontrado', 404);
    }

    // Verificar si el territorio ya está controlado por el equipo del usuario
    if (territorio.controladoPor === equipo.id) {
      throw new AppError('El territorio ya está controlado por tu equipo', 400);
    }

    // Obtener equipo controlador anterior (si existe)
    const equipoAnteriorId = territorio.controladoPor;

    // Conquistar el territorio
    const territorioConquistado = await this.territorioRepositorio.conquistar(territorioId, equipo.id, usuarioId);
    if (!territorioConquistado) {
      throw new AppError('Error al conquistar el territorio', 500);
    }

    // Actualizar estadísticas del equipo
    await this.equipoRepositorio.actualizarEstadisticas(equipo.id, datos.distanciaKm, 1);

    // Quitar territorio del equipo anterior (si existía)
    if (equipoAnteriorId) {
      await this.equipoRepositorio.actualizarEstadisticas(equipoAnteriorId, 0, -1);
    }

    // Actualizar km del usuario
    await this.authRepositorio.actualizarKmTotales(usuarioId, datos.distanciaKm);

    return {
      ...territorioConquistado,
      nombreEquipo: equipo.nombre,
      colorEquipo: equipo.color,
    };
  }

  async crearTerritorio(datos: CrearTerritorioDto): Promise<Territorio> {
    return this.territorioRepositorio.crear(datos);
  }
}

