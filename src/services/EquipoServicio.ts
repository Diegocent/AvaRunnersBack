/**
 * Servicio de equipos: listado, por ID, estadísticas y lista para registro (sin miembros).
 */
import { IEquipoRepositorio } from '../repositories/EquipoRepositorio';
import { IAuthRepositorio } from '../repositories/AuthRepositorio';
import { Equipo, EstadisticasEquipo, EquipoParaRegistro } from '../models/Equipo';
import { AppError } from '../middlewares/errorHandler';

export class EquipoServicio {
  constructor(
    private equipoRepositorio: IEquipoRepositorio,
    private authRepositorio?: IAuthRepositorio
  ) {}

  async obtenerTodosLosEquipos(): Promise<Equipo[]> {
    return this.equipoRepositorio.obtenerTodos();
  }

  async obtenerEquipoPorId(id: string): Promise<Equipo> {
    const equipo = await this.equipoRepositorio.buscarPorId(id);
    if (!equipo) {
      throw new AppError('Equipo no encontrado', 404);
    }
    return equipo;
  }

  async obtenerEstadisticasEquipos(): Promise<EstadisticasEquipo[]> {
    const equipos = await this.equipoRepositorio.obtenerTodos();
    return equipos.map(equipo => ({
      id: equipo.id,
      nombre: equipo.nombre,
      tipo: equipo.tipo,
      color: equipo.color,
      kmTotales: equipo.kmTotales,
      territoriosControlados: equipo.territoriosControlados,
      cantidadMiembros: equipo.cantidadMiembros,
    }));
  }

  /**
   * Obtiene equipos con porcentaje de usuarios para pantalla de registro (paso 3).
   * Guardar por equipoId, mostrar nombre y descripcion.
   */
  async obtenerEquiposParaRegistro(): Promise<EquipoParaRegistro[]> {
    const equipos = await this.equipoRepositorio.obtenerTodos();
    const totalUsuarios = this.authRepositorio
      ? await this.authRepositorio.obtenerTotalUsuariosActivos()
      : equipos.reduce((sum, e) => sum + e.cantidadMiembros, 0);

    return equipos.map(equipo => {
      const porcentajeUsuarios =
        totalUsuarios > 0 ? (equipo.cantidadMiembros / totalUsuarios) * 100 : 0;
      return {
        id: equipo.id,
        nombre: equipo.nombre,
        descripcion: equipo.descripcion ?? null,
        porcentajeUsuarios: Math.round(porcentajeUsuarios * 100) / 100,
      };
    });
  }
}

