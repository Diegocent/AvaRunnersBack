import { Actividad, CrearActividadDto } from '../models/Actividad';

/**
 * IActividadRepositorio - Interfaz
 * Define el contrato para acceso a datos de actividades
 */
export interface IActividadRepositorio {
  obtenerTodos(): Promise<Actividad[]>;
  buscarPorId(id: string): Promise<Actividad | null>;
  buscarPorUsuarioId(usuarioId: string): Promise<Actividad[]>;
  crear(usuarioId: string, datos: CrearActividadDto, intentoConquista: boolean, conquistaExitosa: boolean): Promise<Actividad>;
  obtenerKmTotalesPorUsuario(usuarioId: string): Promise<number>;
  obtenerActividadesEnPeriodo(fechaInicio: Date, fechaFin: Date): Promise<Actividad[]>;
  obtenerCantidadActividadesPorUsuario(usuarioId: string, fechaInicio?: Date, fechaFin?: Date): Promise<number>;
}

/**
 * MockActividadRepositorio
 * Implementación en memoria de IActividadRepositorio
 */
export class MockActividadRepositorio implements IActividadRepositorio {
  private actividades: Actividad[] = [];

  async obtenerTodos(): Promise<Actividad[]> {
    return this.actividades;
  }

  async buscarPorId(id: string): Promise<Actividad | null> {
    const actividad = this.actividades.find(a => a.id === id);
    return actividad || null;
  }

  async buscarPorUsuarioId(usuarioId: string): Promise<Actividad[]> {
    return this.actividades.filter(a => a.usuarioId === usuarioId);
  }

  async crear(
    usuarioId: string,
    datos: CrearActividadDto,
    intentoConquista: boolean,
    conquistaExitosa: boolean
  ): Promise<Actividad> {
    const nuevaActividad: Actividad = {
      id: Math.random().toString(36).substr(2, 9),
      usuarioId,
      territorioId: datos.territorioId || null,
      distanciaKm: datos.distanciaKm,
      intentoConquista,
      conquistaExitosa,
      fechaCreacion: new Date(),
    };
    this.actividades.push(nuevaActividad);
    return nuevaActividad;
  }

  async obtenerKmTotalesPorUsuario(usuarioId: string): Promise<number> {
    const actividadesUsuario = this.actividades.filter(a => a.usuarioId === usuarioId);
    return actividadesUsuario.reduce((suma, a) => suma + a.distanciaKm, 0);
  }

  async obtenerActividadesEnPeriodo(fechaInicio: Date, fechaFin: Date): Promise<Actividad[]> {
    return this.actividades.filter(
      a => a.fechaCreacion >= fechaInicio && a.fechaCreacion <= fechaFin
    );
  }

  async obtenerCantidadActividadesPorUsuario(usuarioId: string, fechaInicio?: Date, fechaFin?: Date): Promise<number> {
    let actividadesUsuario = this.actividades.filter(a => a.usuarioId === usuarioId);
    
    if (fechaInicio && fechaFin) {
      actividadesUsuario = actividadesUsuario.filter(
        a => a.fechaCreacion >= fechaInicio && a.fechaCreacion <= fechaFin
      );
    }
    
    return actividadesUsuario.length;
  }
}

