/**
 * Servicio de actividades: crear actividad (km), actualizar km usuario/equipo y conquista de territorio.
 */
import { IActividadRepositorio } from '../repositories/ActividadRepositorio';
import { IAuthRepositorio } from '../repositories/AuthRepositorio';
import { ITerritorioRepositorio } from '../repositories/TerritorioRepositorio';
import { IEquipoRepositorio } from '../repositories/EquipoRepositorio';
import { Actividad, CrearActividadDto, RespuestaActividad } from '../models/Actividad';
import { TipoEquipo } from '../models/Usuario';
import { AppError } from '../middlewares/errorHandler';

export class ActividadServicio {
  constructor(
    private actividadRepositorio: IActividadRepositorio,
    private authRepositorio: IAuthRepositorio,
    private territorioRepositorio: ITerritorioRepositorio,
    private equipoRepositorio: IEquipoRepositorio
  ) {}

  async crearActividad(
    usuarioId: string,
    equipoUsuario: TipoEquipo,
    datos: CrearActividadDto
  ): Promise<RespuestaActividad> {
    // Validar distancia
    if (datos.distanciaKm <= 0) {
      throw new AppError('La distancia debe ser mayor a 0', 400);
    }

    let intentoConquista = false;
    let conquistaExitosa = false;
    let nombreTerritorio: string | null = null;

    // Si se proporciona un territorio, intentar conquistarlo
    if (datos.territorioId) {
      intentoConquista = true;

      // Verificar si la distancia es suficiente para conquistar (mínimo 1km)
      if (datos.distanciaKm >= 1) {
        const territorio = await this.territorioRepositorio.buscarPorId(datos.territorioId);
        if (territorio) {
          nombreTerritorio = territorio.nombre;

          // Obtener equipo del usuario
          const equipo = await this.equipoRepositorio.buscarPorTipo(equipoUsuario);
          if (equipo && territorio.controladoPor !== equipo.id) {
            // Conquistar el territorio
            const equipoAnteriorId = territorio.controladoPor;
            await this.territorioRepositorio.conquistar(datos.territorioId, equipo.id, usuarioId);

            // Actualizar estadísticas del equipo
            await this.equipoRepositorio.actualizarEstadisticas(equipo.id, 0, 1);
            if (equipoAnteriorId) {
              await this.equipoRepositorio.actualizarEstadisticas(equipoAnteriorId, 0, -1);
            }

            conquistaExitosa = true;
          }
        }
      }
    }

    // Actualizar km totales del usuario
    await this.authRepositorio.actualizarKmTotales(usuarioId, datos.distanciaKm);

    // Actualizar km totales del equipo
    const equipo = await this.equipoRepositorio.buscarPorTipo(equipoUsuario);
    if (equipo) {
      await this.equipoRepositorio.actualizarEstadisticas(equipo.id, datos.distanciaKm, 0);
    }

    // Crear registro de actividad
    const actividad = await this.actividadRepositorio.crear(
      usuarioId,
      datos,
      intentoConquista,
      conquistaExitosa
    );

    // Obtener info del usuario para la respuesta
    const usuario = await this.authRepositorio.buscarPorId(usuarioId);

    return {
      id: actividad.id,
      usuarioId: actividad.usuarioId,
      nombreUsuario: usuario?.nombreUsuario || 'Desconocido',
      territorioId: actividad.territorioId,
      nombreTerritorio,
      distanciaKm: actividad.distanciaKm,
      intentoConquista: actividad.intentoConquista,
      conquistaExitosa: actividad.conquistaExitosa,
      fechaCreacion: actividad.fechaCreacion,
    };
  }

  async obtenerMisActividades(usuarioId: string): Promise<Actividad[]> {
    return this.actividadRepositorio.buscarPorUsuarioId(usuarioId);
  }

  async obtenerTodasLasActividades(): Promise<Actividad[]> {
    return this.actividadRepositorio.obtenerTodos();
  }
}

