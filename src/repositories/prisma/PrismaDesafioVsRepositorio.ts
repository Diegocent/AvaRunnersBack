import { PrismaClient } from '@prisma/client';
import { DesafioVs, EstadoDesafioVs, CrearDesafioVsDto } from '../../models/DesafioVs';

function rowToDesafioVs(row: {
  id: string;
  retadorId: string;
  oponenteId: string;
  territorioId: string;
  distanciaRequerida: { toNumber(): number };
  distanciaRetador: { toNumber(): number } | null;
  distanciaOponente: { toNumber(): number } | null;
  ganadorId: string | null;
  estado: string;
  fechaCreacion: Date;
  fechaCompletado: Date | null;
}): DesafioVs {
  return {
    id: row.id,
    retadorId: row.retadorId,
    oponenteId: row.oponenteId,
    territorioId: row.territorioId,
    distanciaRequerida: Number(row.distanciaRequerida),
    distanciaRetador: row.distanciaRetador != null ? Number(row.distanciaRetador) : null,
    distanciaOponente: row.distanciaOponente != null ? Number(row.distanciaOponente) : null,
    ganadorId: row.ganadorId,
    estado: row.estado as EstadoDesafioVs,
    fechaCreacion: row.fechaCreacion,
    fechaCompletado: row.fechaCompletado,
  };
}

export interface IDesafioVsRepositorio {
  obtenerTodos(): Promise<DesafioVs[]>;
  buscarPorId(id: string): Promise<DesafioVs | null>;
  buscarPorUsuarioId(usuarioId: string): Promise<DesafioVs[]>;
  buscarPendientesPorUsuarioId(usuarioId: string): Promise<DesafioVs[]>;
  crear(retadorId: string, datos: CrearDesafioVsDto): Promise<DesafioVs>;
  actualizarDistanciaRetador(desafioId: string, distancia: number): Promise<DesafioVs | null>;
  actualizarDistanciaOponente(desafioId: string, distancia: number): Promise<DesafioVs | null>;
  completar(desafioId: string, ganadorId: string): Promise<DesafioVs | null>;
  cancelar(desafioId: string): Promise<DesafioVs | null>;
}

export class PrismaDesafioVsRepositorio implements IDesafioVsRepositorio {
  constructor(private prisma: PrismaClient) {}
  private get db() {
    return this.prisma as any;
  }

  async obtenerTodos(): Promise<DesafioVs[]> {
    const list = await this.db.desafioVs.findMany();
    return list.map(rowToDesafioVs);
  }

  async buscarPorId(id: string): Promise<DesafioVs | null> {
    const d = await this.db.desafioVs.findUnique({ where: { id } });
    return d ? rowToDesafioVs(d) : null;
  }

  async buscarPorUsuarioId(usuarioId: string): Promise<DesafioVs[]> {
    const list = await this.db.desafioVs.findMany({
      where: { OR: [{ retadorId: usuarioId }, { oponenteId: usuarioId }] },
    });
    return list.map(rowToDesafioVs);
  }

  async buscarPendientesPorUsuarioId(usuarioId: string): Promise<DesafioVs[]> {
    const list = await this.db.desafioVs.findMany({
      where: {
        OR: [{ retadorId: usuarioId }, { oponenteId: usuarioId }],
        estado: { in: ['PENDIENTE', 'EN_PROGRESO'] },
      },
    });
    return list.map(rowToDesafioVs);
  }

  async crear(retadorId: string, datos: CrearDesafioVsDto): Promise<DesafioVs> {
    const d = await this.db.desafioVs.create({
      data: {
        retadorId,
        oponenteId: datos.oponenteId,
        territorioId: datos.territorioId,
        distanciaRequerida: datos.distanciaRequerida,
      },
    });
    return rowToDesafioVs(d);
  }

  async actualizarDistanciaRetador(desafioId: string, distancia: number): Promise<DesafioVs | null> {
    const d = await this.db.desafioVs.update({
      where: { id: desafioId },
      data: {
        distanciaRetador: distancia,
        estado: 'EN_PROGRESO',
      },
    });
    return rowToDesafioVs(d);
  }

  async actualizarDistanciaOponente(desafioId: string, distancia: number): Promise<DesafioVs | null> {
    const d = await this.db.desafioVs.update({
      where: { id: desafioId },
      data: {
        distanciaOponente: distancia,
        estado: 'EN_PROGRESO',
      },
    });
    return rowToDesafioVs(d);
  }

  async completar(desafioId: string, ganadorId: string): Promise<DesafioVs | null> {
    const d = await this.db.desafioVs.update({
      where: { id: desafioId },
      data: {
        ganadorId,
        estado: 'COMPLETADO',
        fechaCompletado: new Date(),
      },
    });
    return rowToDesafioVs(d);
  }

  async cancelar(desafioId: string): Promise<DesafioVs | null> {
    const d = await this.db.desafioVs.update({
      where: { id: desafioId },
      data: { estado: 'CANCELADO' },
    });
    return rowToDesafioVs(d);
  }
}
