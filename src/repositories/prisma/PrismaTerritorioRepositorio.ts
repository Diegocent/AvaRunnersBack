import { PrismaClient } from '@prisma/client';
import { Territorio, EstadoTerritorio, CrearTerritorioDto, GeometriaGeoJson } from '../../models/Territorio';
import { randomUUID } from 'crypto';

function rowToTerritorio(row: {
  id: string;
  nombre: string;
  descripcion: string | null;
  geometria: unknown;
  estado: string;
  controladoPorId: string | null;
  ultimaConquistaEn: Date | null;
  ultimoConquistadorId: string | null;
  fechaCreacion: Date;
  fechaActualizacion: Date;
}): Territorio {
  return {
    id: row.id,
    nombre: row.nombre,
    descripcion: row.descripcion ?? undefined,
    geometria: row.geometria as GeometriaGeoJson,
    estado: row.estado as EstadoTerritorio,
    controladoPor: row.controladoPorId,
    ultimaConquistaEn: row.ultimaConquistaEn,
    ultimoConquistadorId: row.ultimoConquistadorId,
    fechaCreacion: row.fechaCreacion,
    fechaActualizacion: row.fechaActualizacion,
  };
}

export interface ITerritorioRepositorio {
  obtenerTodos(): Promise<Territorio[]>;
  buscarPorId(id: string): Promise<Territorio | null>;
  crear(datos: CrearTerritorioDto): Promise<Territorio>;
  conquistar(territorioId: string, equipoId: string, usuarioId: string): Promise<Territorio | null>;
  obtenerControladosPorEquipo(equipoId: string): Promise<Territorio[]>;
  obtenerControladosPorUsuario(usuarioId: string): Promise<Territorio[]>;
  contarPorEquipo(equipoId: string): Promise<number>;
}

export class PrismaTerritorioRepositorio implements ITerritorioRepositorio {
  constructor(private prisma: PrismaClient) {}
  private get db() {
    return this.prisma as any;
  }

  async obtenerTodos(): Promise<Territorio[]> {
    const list = await this.db.territorio.findMany();
    return list.map(rowToTerritorio);
  }

  async buscarPorId(id: string): Promise<Territorio | null> {
    const t = await this.db.territorio.findUnique({ where: { id } });
    return t ? rowToTerritorio(t) : null;
  }

  async crear(datos: CrearTerritorioDto): Promise<Territorio> {
    const t = await this.db.territorio.create({
      data: {
        id: randomUUID(),
        nombre: datos.nombre,
        descripcion: datos.descripcion ?? null,
        geometria: datos.geometria as object,
        estado: 'LIBRE',
      },
    });
    return rowToTerritorio(t);
  }

  async conquistar(territorioId: string, equipoId: string, usuarioId: string): Promise<Territorio | null> {
    const t = await this.db.territorio.update({
      where: { id: territorioId },
      data: {
        estado: 'CONTROLADO',
        controladoPorId: equipoId,
        ultimoConquistadorId: usuarioId,
        ultimaConquistaEn: new Date(),
      },
    });
    return rowToTerritorio(t);
  }

  async obtenerControladosPorEquipo(equipoId: string): Promise<Territorio[]> {
    const list = await this.db.territorio.findMany({
      where: { controladoPorId: equipoId },
    });
    return list.map(rowToTerritorio);
  }

  async obtenerControladosPorUsuario(usuarioId: string): Promise<Territorio[]> {
    const list = await this.db.territorio.findMany({
      where: { ultimoConquistadorId: usuarioId },
    });
    return list.map(rowToTerritorio);
  }

  async contarPorEquipo(equipoId: string): Promise<number> {
    return this.db.territorio.count({
      where: { controladoPorId: equipoId },
    });
  }
}
