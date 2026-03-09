import { PrismaClient } from '@prisma/client';
import { Equipo } from '../../models/Equipo';
import { TipoEquipo } from '../../models/Usuario';
import { IEquipoRepositorio } from '../EquipoRepositorio';

function rowToEquipo(row: {
  id: string;
  nombre: string;
  descripcion?: string | null;
  tipo: string;
  color: string;
  kmTotales: { toNumber(): number };
  territoriosControlados: number;
  cantidadMiembros: number;
  fechaCreacion: Date;
}): Equipo {
  return {
    id: row.id,
    nombre: row.nombre,
    descripcion: row.descripcion ?? undefined,
    tipo: row.tipo as TipoEquipo,
    color: row.color,
    kmTotales: Number(row.kmTotales),
    territoriosControlados: row.territoriosControlados,
    cantidadMiembros: row.cantidadMiembros,
    fechaCreacion: row.fechaCreacion,
  };
}

export class PrismaEquipoRepositorio implements IEquipoRepositorio {
  constructor(private prisma: PrismaClient) {}
  private get db() {
    return this.prisma as any;
  }

  async obtenerTodos(): Promise<Equipo[]> {
    const list = await this.db.equipo.findMany();
    return list.map(rowToEquipo);
  }

  async buscarPorId(id: string): Promise<Equipo | null> {
    const e = await this.db.equipo.findUnique({ where: { id } });
    return e ? rowToEquipo(e) : null;
  }

  async buscarPorTipo(tipo: TipoEquipo): Promise<Equipo | null> {
    const e = await this.db.equipo.findUnique({
      where: { tipo: tipo as any },
    });
    return e ? rowToEquipo(e) : null;
  }

  async actualizarEstadisticas(
    equipoId: string,
    kmAAgregar: number,
    cambioTerritorios: number
  ): Promise<Equipo | null> {
    const e = await this.db.equipo.update({
      where: { id: equipoId },
      data: {
        kmTotales: { increment: kmAAgregar },
        territoriosControlados: { increment: cambioTerritorios },
      },
    });
    return rowToEquipo(e);
  }

  async incrementarCantidadMiembros(equipoId: string): Promise<void> {
    await this.db.equipo.update({
      where: { id: equipoId },
      data: { cantidadMiembros: { increment: 1 } },
    });
  }
}
