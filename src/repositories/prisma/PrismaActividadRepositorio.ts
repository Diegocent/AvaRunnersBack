import { PrismaClient } from '@prisma/client';
import { Actividad, CrearActividadDto } from '../../models/Actividad';

function rowToActividad(row: {
  id: string;
  usuarioId: string;
  territorioId: string | null;
  distanciaKm: { toNumber(): number };
  intentoConquista: boolean;
  conquistaExitosa: boolean;
  fechaCreacion: Date;
}): Actividad {
  return {
    id: row.id,
    usuarioId: row.usuarioId,
    territorioId: row.territorioId,
    distanciaKm: Number(row.distanciaKm),
    intentoConquista: row.intentoConquista,
    conquistaExitosa: row.conquistaExitosa,
    fechaCreacion: row.fechaCreacion,
  };
}

export interface IActividadRepositorio {
  obtenerTodos(): Promise<Actividad[]>;
  buscarPorId(id: string): Promise<Actividad | null>;
  buscarPorUsuarioId(usuarioId: string): Promise<Actividad[]>;
  crear(
    usuarioId: string,
    datos: CrearActividadDto,
    intentoConquista: boolean,
    conquistaExitosa: boolean
  ): Promise<Actividad>;
  obtenerKmTotalesPorUsuario(usuarioId: string): Promise<number>;
  obtenerActividadesEnPeriodo(fechaInicio: Date, fechaFin: Date): Promise<Actividad[]>;
  obtenerCantidadActividadesPorUsuario(usuarioId: string, fechaInicio?: Date, fechaFin?: Date): Promise<number>;
}

export class PrismaActividadRepositorio implements IActividadRepositorio {
  constructor(private prisma: PrismaClient) {}
  private get db() {
    return this.prisma as any;
  }

  async obtenerTodos(): Promise<Actividad[]> {
    const list = await this.db.actividad.findMany();
    return list.map(rowToActividad);
  }

  async buscarPorId(id: string): Promise<Actividad | null> {
    const a = await this.db.actividad.findUnique({ where: { id } });
    return a ? rowToActividad(a) : null;
  }

  async buscarPorUsuarioId(usuarioId: string): Promise<Actividad[]> {
    const list = await this.db.actividad.findMany({
      where: { usuarioId },
      orderBy: { fechaCreacion: 'desc' },
    });
    return list.map(rowToActividad);
  }

  async crear(
    usuarioId: string,
    datos: CrearActividadDto,
    intentoConquista: boolean,
    conquistaExitosa: boolean
  ): Promise<Actividad> {
    const a = await this.db.actividad.create({
      data: {
        usuarioId,
        territorioId: datos.territorioId ?? null,
        distanciaKm: datos.distanciaKm,
        intentoConquista,
        conquistaExitosa,
      },
    });
    return rowToActividad(a);
  }

  async obtenerKmTotalesPorUsuario(usuarioId: string): Promise<number> {
    const agg = await this.db.actividad.aggregate({
      where: { usuarioId },
      _sum: { distanciaKm: true },
    });
    return Number(agg._sum.distanciaKm ?? 0);
  }

  async obtenerActividadesEnPeriodo(fechaInicio: Date, fechaFin: Date): Promise<Actividad[]> {
    const list = await this.db.actividad.findMany({
      where: {
        fechaCreacion: { gte: fechaInicio, lte: fechaFin },
      },
    });
    return list.map(rowToActividad);
  }

  async obtenerCantidadActividadesPorUsuario(
    usuarioId: string,
    fechaInicio?: Date,
    fechaFin?: Date
  ): Promise<number> {
    const where: { usuarioId: string; fechaCreacion?: { gte: Date; lte: Date } } = { usuarioId };
    if (fechaInicio && fechaFin) {
      where.fechaCreacion = { gte: fechaInicio, lte: fechaFin };
    }
    return this.db.actividad.count({ where });
  }
}
